// /api/users/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db"; // Adjust path to your db connection
import { UserCategoryPreferencesTable, UsersTable } from "@/db/schema"; // Adjust path to your schema
import { eq, and } from "drizzle-orm";

export async function PUT(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    const { userId, categoryIds } = body;

    // Validation
    if (!userId || typeof userId !== "string") {
      return NextResponse.json(
        { error: "User ID is required and must be a string" },
        { status: 400 }
      );
    }

    if (!categoryIds || !Array.isArray(categoryIds)) {
      return NextResponse.json(
        { error: "Category IDs are required and must be an array" },
        { status: 400 }
      );
    }

    if (categoryIds.length === 0) {
      return NextResponse.json(
        { error: "At least one category must be selected" },
        { status: 400 }
      );
    }

    // Validate categoryIds are strings
    const invalidCategoryIds = categoryIds.filter(id => typeof id !== "string");
    if (invalidCategoryIds.length > 0) {
      return NextResponse.json(
        { error: "All category IDs must be strings" },
        { status: 400 }
      );
    }

    // Start transaction
    await db.transaction(async (tx) => {
      // Delete existing preferences for this user
      await tx
        .delete(UserCategoryPreferencesTable)
        .where(eq(UserCategoryPreferencesTable.userId, userId));

      // Insert new preferences
      const preferences = categoryIds.map((categoryId: string, index: number) => ({
        userId,
        categoryId,
        priority: index + 1, // Priority based on selection order
        isActive: true,
      }));

      await tx
        .insert(UserCategoryPreferencesTable)
        .values(preferences);

       await tx
        .update(UsersTable)
        .set({
          loginTime : "1",
          updatedAt: new Date(),
        })
        .where(eq(UsersTable.id, userId))
    });

    return NextResponse.json(
      {
        success: true,
        message: "Category preferences updated successfully",
        data: {
          userId,
          categoryCount: categoryIds.length,
          categories: categoryIds,
        },
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error updating user category preferences:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update category preferences",
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}

// Optional: Add GET method to retrieve user's current categories
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    const preferences = await db
      .select({
        categoryId: UserCategoryPreferencesTable.categoryId,
        priority: UserCategoryPreferencesTable.priority,
        createdAt: UserCategoryPreferencesTable.createdAt,
      })
      .from(UserCategoryPreferencesTable)
      .where(
        and(
          eq(UserCategoryPreferencesTable.userId, userId),
          eq(UserCategoryPreferencesTable.isActive, true)
        )
      )
      .orderBy(UserCategoryPreferencesTable.priority);

    return NextResponse.json(
      {
        success: true,
        data: {
          userId,
          categories: preferences.map(p => p.categoryId),
          preferences,
        },
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error fetching user category preferences:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch category preferences",
      },
      { status: 500 }
    );
  }
}

/*
USAGE EXAMPLES:

1. Set user categories (PUT request):
POST /api/users/route
Body: {
  "userId": "user-uuid-here",
  "categoryIds": ["sports-uuid", "politics-uuid", "entertainment-uuid"]
}

2. Get user categories (GET request):
GET /api/users/route?userId=user-uuid-here

FRONTEND USAGE:

// Set categories
const updateCategories = async (userId: string, categoryIds: string[]) => {
  const response = await fetch('/api/users/route', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      userId,
      categoryIds,
    }),
  });
  
  const data = await response.json();
  return data;
};

// Get categories
const getUserCategories = async (userId: string) => {
  const response = await fetch(`/api/users/route?userId=${userId}`);
  const data = await response.json();
  return data;
};
*/