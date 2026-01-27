import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  CaseStudiesTable,
  ServiceDomainsTable,
  ServiceCategoriesTable,
} from "@/db/schema";

export async function POST(req: Request) {
  try {
    // 🔹 Header se userId nikalo
    const userId = req.headers.get("key");

    // ❌ userId missing
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Key is required in headers" },
        { status: 400 }
      );
    }

    // ✅ Sirf us user ke case studies fetch karo
    const caseStudies = await db
      .select({
        id: CaseStudiesTable.id,
        status: CaseStudiesTable.status,
        caseStudyName: CaseStudiesTable.caseStudyName,
        // createdAt: CaseStudiesTable.createdAt,
        data: CaseStudiesTable.data,

        // serviceDomain: {
        //   id: ServiceDomainsTable.id,
        //   name: ServiceDomainsTable.name,
        // },

        // category: {
        //   id: ServiceCategoriesTable.id,
        //   name: ServiceCategoriesTable.name,
        // },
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
    console.error("POST /case-studies error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch case studies" },
      { status: 500 }
    );
  }
}
