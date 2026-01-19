// import { NextResponse } from "next/server";
// import { eq } from "drizzle-orm";
// import { CaseStudiesTable, ServiceCategoriesTable, ServiceDomainsTable } from "@/db/schema";
// import { db } from "@/db";
// import { auth } from "@/auth"; // or however you get server-side auth

// /**
//  * GET → list case studies
//  */
// export async function GET() {
//   try {
//     // Get the current user from server-side session
//     // const session = await auth();
    
//     // if (!session?.user?.id) {
//     //   return NextResponse.json(
//     //     { success: false, message: "Unauthorized" },
//     //     { status: 401 }
//     //   );
//     // }

//     const caseStudies = await db
//       .select({
//         id: CaseStudiesTable.id,
//         status: CaseStudiesTable.status,
//         createdAt: CaseStudiesTable.createdAt,
//         data: CaseStudiesTable.data,

//         serviceDomain: {
//           id: ServiceDomainsTable.id,
//           name: ServiceDomainsTable.name,
//         },

//         category: {
//           id: ServiceCategoriesTable.id,
//           name: ServiceCategoriesTable.name,
//         },
//       })
//       .from(CaseStudiesTable)
//       .leftJoin(
//         ServiceDomainsTable,
//         eq(CaseStudiesTable.serviceDomainId, ServiceDomainsTable.id)
//       )
//       .leftJoin(
//         ServiceCategoriesTable,
//         eq(CaseStudiesTable.categoryId, ServiceCategoriesTable.id)
//       )
//       .where(eq(CaseStudiesTable.userId, "user_id")) // Filter by actual user ID
//       .orderBy(CaseStudiesTable.createdAt);
//     return NextResponse.json({ success: true, data: caseStudies });
//   } catch (err) {
//     console.error(err);   
//     return NextResponse.json(
//       { success: false, message: "Failed to fetch case studies" },
//       { status: 500 }
//     );
//   }
// }/**
//  * POST → create case study
//  */
// export async function POST(req: Request) {
//   try {
//     const body = await req.json();

//     const {
//       userId,
//       serviceDomainId,
//       categoryId,
//       data,
//       status,
//     } = body;

//     if (!userId || !serviceDomainId || !data) {
//       return NextResponse.json(
//         { success: false, message: "Missing required fields" },
//         { status: 400 }
//       );
//     }

//     const [created] = await db
//       .insert(CaseStudiesTable)
//       .values({
//         userId,
//         serviceDomainId,
//         categoryId,
//         data,
//         status: status ?? "DRAFT",
//       })
//       .returning();

//     return NextResponse.json({ success: true, data: created });
//   } catch (err) {
//     console.error(err);
//     return NextResponse.json(
//       { success: false, message: "Failed to create case study" },
//       { status: 500 }
//     );
//   }
// }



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
