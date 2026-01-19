// actions/user.ts
import { db } from "@/db";
import { UserRole , UsersTable } from "@/db/schema";
import { eq } from "drizzle-orm";

// Update your UserData type to include new fields
export interface UserData {
  email: string;
  name: string;
  password?: string | null;
  phone: string;
  role: (typeof UserRole.enumValues)[number];
  provider?: string;
  googleId?: string | null;
  image?: string | null;
  emailVerified?: Date | null;
}

export async function findUserByEmail(email: string) {
  try {
    return await db.query.UsersTable.findFirst({
      where: eq(UsersTable.email, email),
    });
  } catch (error) {
    console.error(`Error finding user by email: ${email}`, error);
    throw error;
  }
}

// Updated createUser method to handle new fields
export async function createUser(data: UserData) {
  try {
    const results = await db
      .insert(UsersTable)
      .values({
        email: data.email,
        name: data.name,
        password: data.password || null, // Allow null for Google users
        phone: data.phone,
        role: data.role,
        provider: data.provider || "email", // Default to email
        googleId: data.googleId || null,
        image: data.image || null,
        emailVerified: data.emailVerified || null,
        updatedAt: new Date(),
      })
      .returning();
    return results[0] || null;
  } catch (error) {
    console.error(`Error creating user with data:`, data, error);
    throw error;
  }
}

// Add new method to find user by Google ID
export async function findUserByGoogleId(googleId: string) {
  try {
    return await db.query.UsersTable.findFirst({
      where: eq(UsersTable.googleId, googleId),
    });
  } catch (error) {
    console.error(`Error finding user by Google ID: ${googleId}`, error);
    throw error;
  }
}

// Optional: Method to find user by email OR Google ID
export async function findUserByEmailOrGoogleId(email: string, googleId?: string) {
  try {
    if (googleId) {
      // First try to find by Google ID
      const userByGoogleId = await findUserByGoogleId(googleId);
      if (userByGoogleId) return userByGoogleId;
    }
    
    // Fall back to email search
    return await findUserByEmail(email);
  } catch (error) {
    console.error(`Error finding user by email/Google ID`, error);
    throw error;
  }
}

// Method to update user with Google info (for linking accounts)
export async function linkGoogleAccount(userId: string, googleData: {
  googleId: string;
  image?: string;
  provider: string;
}) {
  try {
    const results = await db
      .update(UsersTable)
      .set({
        googleId: googleData.googleId,
        provider: googleData.provider,
        image: googleData.image || null,
        updatedAt: new Date(),
      })
      .where(eq(UsersTable.id, userId))
      .returning();
    
    return results[0] || null;
  } catch (error) {
    console.error(`Error linking Google account for user: ${userId}`, error);
    throw error;
  }
}

export async function deleteUser(id: string) {
  try {
    await db.delete(UsersTable).where(eq(UsersTable.id, id));
  } catch (error) {
    console.error(`Error deleting user with id: ${id}`, error);
    throw error;
  }
}

export async function findUserById(id: string) {
  try {
    return await db.query.UsersTable.findFirst({
      where: eq(UsersTable.id, id),
    });
  } catch (error) {
    console.error(`Error finding user by id: ${id}`, error);
    throw error;
  }
}


export async function markUserEmailVerified(userId: string) {
  try {
    await db
      .update(UsersTable)
      .set({
        emailVerified: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(UsersTable.id, userId));
  } catch (error) {
    console.error("Error on creating user", error);
    throw error;
  }
}

// import { db } from "@/db";
// import { UserRole, UsersTable } from "@/db/schema";
// import { eq } from "drizzle-orm";

// interface UserData {
//   email: string;
//   name: string;
//   password: string;
//   phone: string;
//   role: (typeof UserRole.enumValues)[number];
// }

// export async function createUser(data: UserData) {
//   try {
//     const results = await db
//       .insert(UsersTable)
//       .values({
//         email: data.email,
//         name: data.name,
//         password: data.password,
//         phone: data.phone,
//         role: data.role,
//         updatedAt: new Date(),
//       })
//       .returning();
//     return results[0] || null;
//   } catch (error) {
//     console.error(
//       `Error deleting email-verification-token with data: ${data}`,
//       error
//     );
//     throw error;
//   }
// }

// export async function deleteUser(id: string) {
//   try {
//     await db.delete(UsersTable).where(eq(UsersTable.id, id));
//   } catch (error) {
//     console.error(`Error deleting user with id: ${id}`, error);
//     throw error;
//   }
// }

// export async function findUserById(id: string) {
//   try {
//     return await db.query.UsersTable.findFirst({
//       where: eq(UsersTable.id, id),
//     });
//   } catch (error) {
//     console.error(`Error finding user by id: ${id}`, error);
//     throw error;
//   }
// }

// export async function findUserByEmail(email: string) {
//   try {
//     return await db.query.UsersTable.findFirst({
//       where: eq(UsersTable.email, email),
//     });
//   } catch (error) {
//     console.error(`Error finding user by email: ${email}`, error);
//     throw error;
//   }
// }

// export async function markUserEmailVerified(userId: string) {
//   try {
//     await db
//       .update(UsersTable)
//       .set({
//         emailVerified: new Date(),
//         updatedAt: new Date(),
//       })
//       .where(eq(UsersTable.id, userId));
//   } catch (error) {
//     console.error("Error on creating user", error);
//     throw error;
//   }
// }
