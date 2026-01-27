import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import {
  CaseStudiesTable,
  ServiceCategoriesTable,
  ServiceDomainsTable,
} from "@/db/schema";
import { db } from "@/db";

export async function GET(req: Request) {
  try {
    // 🔹 URL se userId nikaalo
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("key");

    // ❌ userId nahi aaya
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "User ID is required" },
        { status: 400 }
      );
    }

    // ✅ Sirf us user ke case studies fetch karo
    const caseStudies = await db
      .select({
        id: CaseStudiesTable.id,
        status: CaseStudiesTable.status,
        createdAt: CaseStudiesTable.createdAt,
        data: CaseStudiesTable.data,
caseStudyName: CaseStudiesTable.caseStudyName,
        serviceDomain: {
          id: ServiceDomainsTable.id,
          name: ServiceDomainsTable.name,
        },

        category: {
          id: ServiceCategoriesTable.id,
          name: ServiceCategoriesTable.name,
        },
      })
      .from(CaseStudiesTable)
      .leftJoin(
        ServiceDomainsTable,
        eq(CaseStudiesTable.serviceDomainId, ServiceDomainsTable.id)
      )
      .leftJoin(
        ServiceCategoriesTable,
        eq(CaseStudiesTable.categoryId, ServiceCategoriesTable.id)
      )
      .where(eq(CaseStudiesTable.userId, userId))
      .orderBy(CaseStudiesTable.createdAt);

    return NextResponse.json({
      success: true,
      data: caseStudies,
    });
  } catch (error) {
    console.error("GET /case-studies error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch case studies" },
      { status: 500 }
    );
  }
}

 export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      userId,
      serviceDomainId,
      categoryId,
      data,
      status,
      caseStudyName
    } = body;

    if (!userId || !serviceDomainId || !data) {
      return NextResponse.json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(CaseStudiesTable)
      .values({
        userId,
        serviceDomainId,
        categoryId,
        data,
        status: status ?? "DRAFT",
        caseStudyName,
      })
      .returning();

    return NextResponse.json({ success: true, data: created });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { success: false, message: "Failed to create case study" },
      { status: 500 }
    );
  }
}




// PATCH - Update case study
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await req.json();

    const { data, status, serviceDomainId, categoryId } = body;

    // Build update object dynamically
    const updateData: any = {};
    
    if (data !== undefined) updateData.data = data;
    if (status !== undefined) updateData.status = status;
    if (serviceDomainId !== undefined) updateData.serviceDomainId = serviceDomainId;
    if (categoryId !== undefined) updateData.categoryId = categoryId;
    
    updateData.updatedAt = new Date();

    const [updated] = await db
      .update(CaseStudiesTable)
      .set(updateData)
      .where(eq(CaseStudiesTable.id, id))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Case study not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: updated,
    });
  } catch (error) {
    console.error("PATCH /case-studies/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update case study" },
      { status: 500 }
    );
  }
}

// DELETE case study
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const [deleted] = await db
      .delete(CaseStudiesTable)
      .where(eq(CaseStudiesTable.id, id))
      .returning();

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Case study not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Case study deleted successfully",
    });
  } catch (error) {
    console.error("DELETE /case-studies/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete case study" },
      { status: 500 }
    );
  }
}