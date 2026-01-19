// app/api/auth/google/route.ts
import { db } from "@/db";
import { UsersTable } from "@/db/schema";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';

export async function POST(req: Request) {
  try {
    const { idToken } = await req.json(); // Changed from accessToken to idToken

    console.log("🔍 Received ID token:", idToken ? "Present" : "Missing");
    
    if (!idToken) {
      return NextResponse.json(
        { success: false, error: "ID token is required" },
        { status: 400 }
      );
    }

    // Verify ID token instead of using access token
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    
    const ticket = await client.verifyIdToken({
      idToken: idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const googleUser = ticket.getPayload();
    
    if (!googleUser) {
      return NextResponse.json(
        { success: false, error: "Invalid ID token" },
        { status: 401 }
      );
    }

    const { sub: googleId, email, name, picture, email_verified } = googleUser;

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email not provided by Google" },
        { status: 400 }
      );
    }

    // Check if user exists by email
    const existingUsers = await db
      .select()
      .from(UsersTable)
      .where(eq(UsersTable.email, email))
      .limit(1);

    let user;

    if (existingUsers.length === 0) {
      // Create new user
      const [newUser] = await db
        .insert(UsersTable)
        .values({
          name: name || 'Google User',
          email: email,
          emailVerified: email_verified ? new Date() : null,
          googleId: googleId,
          provider: 'google',
          image: picture || null,
          password: null,
          role: 'USER',
        })
        .returning();

      user = newUser;
    } else {
      // Update existing user with Google info if not already linked
      const existingUser = existingUsers[0];
      
      if (!existingUser.googleId) {
        const [updatedUser] = await db
          .update(UsersTable)
          .set({
            googleId: googleId,
            provider: 'google',
            emailVerified: email_verified ? new Date() : existingUser.emailVerified,
            image: picture || existingUser.image,
            updatedAt: new Date(),
          })
          .where(eq(UsersTable.id, existingUser.id))
          .returning();
        
        user = updatedUser;
      } else {
        user = existingUser;
      }
    }

    // Generate JWT token (same as your regular login)
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role 
      },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      loginTime : user.loginTime,
      image: user.image,
      googleId: user.googleId,
      provider: user.provider,
    };

    return NextResponse.json({
      user: userData,
      token: token,
      message: "Google authentication successful",
    });

  } catch (error) {
    console.error("Google auth error:", error);
    return NextResponse.json(
      { success: false, error: "Authentication failed. Please login again." },
      { status: 500 }
    );
  }
}
