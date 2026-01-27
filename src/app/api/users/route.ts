import { NextResponse } from "next/server";
import { db } from "@/db";
import { UsersTable } from "@/db/schema";

export async function GET() {
  try {
    const users = await db
      .select({
        id: UsersTable.id,
        name: UsersTable.name,
      })
      .from(UsersTable);

    return NextResponse.json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("GET /users error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch users" },
      { status: 500 }
    );
  }
}