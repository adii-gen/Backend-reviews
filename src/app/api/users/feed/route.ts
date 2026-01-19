/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
// /api/users/feed/route.ts
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db"; // Adjust path to your db connection
import { 
  UserCategoryPreferencesTable, 
  ArticlesTable, 
  CategoriesTable,
  AuthorsTable 
} from "@/db/schema"; // Adjust path to your schema
import { eq, and, inArray, count, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    // Validation
    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    if (page < 1 || limit < 1) {
      return NextResponse.json(
        { error: "Page and limit must be positive numbers" },
        { status: 400 }
      );
    }

    if (limit > 50) {
      return NextResponse.json(
        { error: "Limit cannot exceed 50 articles per page" },
        { status: 400 }
      );
    }

    // First, get user's preferred categories
    const userPreferences = await db
      .select({ 
        categoryId: UserCategoryPreferencesTable.categoryId,
        priority: UserCategoryPreferencesTable.priority 
      })
      .from(UserCategoryPreferencesTable)
      .where(
        and(
          eq(UserCategoryPreferencesTable.userId, userId),
          eq(UserCategoryPreferencesTable.isActive, true)
        )
      )
      .orderBy(UserCategoryPreferencesTable.priority);

    // If user has no category preferences, return empty feed
    if (userPreferences.length === 0) {
      return NextResponse.json(
        {
          success: true,
          message: "No category preferences found. Please select your preferred categories first.",
          data: {
            articles: [],
            pagination: {
              currentPage: page,
              totalPages: 0,
              totalArticles: 0,
              hasNextPage: false,
              hasPreviousPage: false,
            },
            userCategories: [],
          },
        },
        { status: 200 }
      );
    }

    const preferredCategoryIds = userPreferences.map(p => p.categoryId);
    const offset = (page - 1) * limit;

    // Fetch articles from user's preferred categories
    const articles = await db
      .select({
        // Article details
        id: ArticlesTable.id,
        title: ArticlesTable.title,
        slug: ArticlesTable.slug,
        summary: ArticlesTable.summary,
        content: ArticlesTable.content,
        featuredImage: ArticlesTable.featuredImage,
        featuredImageAlt: ArticlesTable.featuredImageAlt,
        authorName: ArticlesTable.authorName,
        publicationDate: ArticlesTable.publicationDate,
        readingTime: ArticlesTable.readingTime,
        viewCount: ArticlesTable.viewCount,
        likeCount: ArticlesTable.likeCount,
        commentCount: ArticlesTable.commentCount,
        isTrending: ArticlesTable.isTrending,
        tags: ArticlesTable.tags,
        
        // Category info
        categoryId: CategoriesTable.id,
        categoryName: CategoriesTable.name,
        categorySlug: CategoriesTable.slug,
        categoryColor: CategoriesTable.color,
        categoryIcon: CategoriesTable.icon,
        
        // Author info (if available)
        authorId: AuthorsTable.id,
        authorBio: AuthorsTable.bio,
        authorAvatar: AuthorsTable.avatar,
      })
      .from(ArticlesTable)
      .leftJoin(CategoriesTable, eq(ArticlesTable.categoryId, CategoriesTable.id))
      .leftJoin(AuthorsTable, eq(ArticlesTable.authorId, AuthorsTable.id))
      .where(
        and(
          eq(ArticlesTable.status, "Published"),
          inArray(ArticlesTable.categoryId, preferredCategoryIds)
        )
      )
      .orderBy(
       sql`RANDOM()`
      )
      .limit(limit)
      .offset(offset);

    // Get total count for pagination
    const totalCount = await db
      .select({ count: count() })
      .from(ArticlesTable)
      .where(
        and(
          eq(ArticlesTable.status, "Published"),
          inArray(ArticlesTable.categoryId, preferredCategoryIds)
        )
      );

    const totalArticles = totalCount[0]?.count || 0;
    const totalPages = Math.ceil(totalArticles / limit);

    // Get category names for response
    const categoryNames = await db
      .select({
        id: CategoriesTable.id,
        name: CategoriesTable.name,
        slug: CategoriesTable.slug,
      })
      .from(CategoriesTable)
      .where(inArray(CategoriesTable.id, preferredCategoryIds));

    return NextResponse.json(
      {
        success: true,
        message: `Found ${articles.length} articles from your preferred categories`,
        data: {
          articles,
          pagination: {
            currentPage: page,
            totalPages,
            totalArticles,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
            limit,
          },
          userCategories: categoryNames,
          preferences: userPreferences,
        },
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Error fetching user feed:", error);
    
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch personalized feed",
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}

/*
USAGE EXAMPLES:

1. Get user's personalized feed:
GET /api/users/feed/route?userId=user-uuid-here

2. Get with pagination:
GET /api/users/feed/route?userId=user-uuid-here&page=2&limit=20

3. Get first page with custom limit:
GET /api/users/feed/route?userId=user-uuid-here&limit=15

RESPONSE EXAMPLE:
{
  "success": true,
  "message": "Found 10 articles from your preferred categories",
  "data": {
    "articles": [
      {
        "id": "article-uuid",
        "title": "Sports News Title",
        "slug": "sports-news-title",
        "summary": "Article summary...",
        "featuredImage": "image-url",
        "authorName": "John Doe",
        "publicationDate": "2024-01-15T10:30:00Z",
        "readingTime": 5,
        "viewCount": 1250,
        "likeCount": 45,
        "categoryName": "Sports",
        "categorySlug": "sports",
        "categoryColor": "#FF6B6B"
      }
      // ... more articles
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalArticles": 47,
      "hasNextPage": true,
      "hasPreviousPage": false,
      "limit": 10
    },
    "userCategories": [
      { "id": "cat1", "name": "Sports", "slug": "sports" },
      { "id": "cat2", "name": "Politics", "slug": "politics" }
    ]
  }
}

FRONTEND USAGE:

const getUserFeed = async (userId: string, page = 1, limit = 10) => {
  const response = await fetch(
    `/api/users/feed/route?userId=${userId}&page=${page}&limit=${limit}`
  );
  const data = await response.json();
  return data;
};

// Usage in component
const { data } = await getUserFeed("user-123", 1, 20);
const articles = data.articles;
*/