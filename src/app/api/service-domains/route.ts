// app/api/service-domains/route.ts
import { NextResponse } from "next/server";
import { db } from "@/db";
import { ServiceDomainsTable } from "@/db/schema";
import { eq } from "drizzle-orm";

/* =======================
   GET: All Service Domains
======================= */
export async function GET() {
  try {
    const domains = await db
      .select()
      .from(ServiceDomainsTable)
      .orderBy(ServiceDomainsTable.createdAt);

    return NextResponse.json(
      { success: true, data: domains },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET Service Domains Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch service domains" },
      { status: 500 }
    );
  }
}

/* =======================
   POST: Create Service Domain
======================= */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, description, isActive } = body;

    if (!name) {
      return NextResponse.json(
        { success: false, message: "Name is required" },
        { status: 400 }
      );
    }

    const [domain] = await db
      .insert(ServiceDomainsTable)
      .values({
        name,
        description,
        isActive: isActive ?? true,
      })
      .returning();

    return NextResponse.json(
      { success: true, data: domain },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST Service Domain Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create service domain" },
      { status: 500 }
    );
  }
}
