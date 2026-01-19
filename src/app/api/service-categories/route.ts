// app/api/service-categories/route.ts
import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  ServiceCategoriesTable,
  ServiceDomainsTable,
} from "@/db/schema";
import { eq } from "drizzle-orm";

/* =======================
   GET: Service Categories
   ?domainId=uuid (optional)
======================= */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const domainId = searchParams.get("domainId");

    const query = db
      .select({
        id: ServiceCategoriesTable.id,
        name: ServiceCategoriesTable.name,
        description: ServiceCategoriesTable.description,
        serviceDomainId: ServiceCategoriesTable.serviceDomainId,
        domainName: ServiceDomainsTable.name,
        createdAt: ServiceCategoriesTable.createdAt,
      })
      .from(ServiceCategoriesTable)
      .leftJoin(
        ServiceDomainsTable,
        eq(ServiceCategoriesTable.serviceDomainId, ServiceDomainsTable.id)
      );

    if (domainId) {
      query.where(eq(ServiceCategoriesTable.serviceDomainId, domainId));
    }

    const categories = await query;

    return NextResponse.json(
      { success: true, data: categories },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET Service Categories Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch service categories" },
      { status: 500 }
    );
  }
}

/* =======================
   POST: Create Service Category
======================= */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, description, serviceDomainId } = body;

    if (!name || !serviceDomainId) {
      return NextResponse.json(
        {
          success: false,
          message: "name and serviceDomainId are required",
        },
        { status: 400 }
      );
    }

    const [category] = await db
      .insert(ServiceCategoriesTable)
      .values({
        name,
        description,
        serviceDomainId,
      })
      .returning();

    return NextResponse.json(
      { success: true, data: category },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST Service Category Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create service category" },
      { status: 500 }
    );
  }
}
