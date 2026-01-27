// app/api/case-studies/[id]/route.ts

import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import {
  CaseStudiesTable,
  ServiceCategoriesTable,
  ServiceDomainsTable,
} from "@/db/schema";
import { db } from "@/db";

// GET single case study by ID
export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const [caseStudy] = await db
      .select({
        id: CaseStudiesTable.id,
        status: CaseStudiesTable.status,
        createdAt: CaseStudiesTable.createdAt,
        updatedAt: CaseStudiesTable.updatedAt,
        userId: CaseStudiesTable.userId,
        serviceDomainId: CaseStudiesTable.serviceDomainId,
        categoryId: CaseStudiesTable.categoryId,
        data: CaseStudiesTable.data,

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
      .where(eq(CaseStudiesTable.id, id))
      .limit(1);

    if (!caseStudy) {
      return NextResponse.json(
        { success: false, message: "Case study not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: caseStudy,
    });
  } catch (error) {
    console.error("GET /case-studies/[id] error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch case study" },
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