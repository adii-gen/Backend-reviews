/* eslint-disable @typescript-eslint/no-unused-vars */

import { findUserByEmail } from "@/actions/user";
import { sendEmail } from "@/lib/mailer";
import { generateEmailVerificationToken } from "@/lib/token";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string(),
});

// Professional email template function
const createActivationEmailTemplate = (activationUrl: string, userName: string) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Activate Your Apartment Times Account</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                color: #333333;
                background-color: #f8f9fa;
            }
            .email-container {
                max-width: 600px;
                margin: 0 auto;
                background-color: #ffffff;
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                padding: 30px 20px;
                text-align: center;
            }
            .logo {
                max-width: 180px;
                height: auto;
                margin-bottom: 10px;
            }
            .header-text {
                color: #ffffff;
                font-size: 24px;
                font-weight: 600;
                margin: 0;
            }
            .content {
                padding: 40px 30px;
            }
            .greeting {
                font-size: 20px;
                font-weight: 600;
                color: #2c3e50;
                margin-bottom: 20px;
            }
            .message {
                font-size: 16px;
                color: #555555;
                line-height: 1.7;
                margin-bottom: 30px;
            }
            .cta-container {
                text-align: center;
                margin: 35px 0;
            }
            .cta-button {
                display: inline-block;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: #ffffff;
                text-decoration: none;
                font-weight: 600;
                font-size: 16px;
                padding: 15px 35px;
                border-radius: 50px;
                transition: all 0.3s ease;
                box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
            }
            .cta-button:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
            }
            .alternative-link {
                margin-top: 25px;
                padding-top: 25px;
                border-top: 1px solid #eee;
                font-size: 14px;
                color: #777777;
                line-height: 1.6;
            }
            .alternative-link a {
                color: #667eea;
                word-break: break-all;
            }
            .footer {
                background-color: #f8f9fa;
                padding: 25px 30px;
                text-align: center;
                border-top: 1px solid #eee;
            }
            .footer-text {
                font-size: 14px;
                color: #888888;
                margin-bottom: 10px;
            }
            .social-links {
                margin-top: 15px;
            }
            .social-links a {
                color: #667eea;
                text-decoration: none;
                margin: 0 10px;
                font-size: 14px;
            }
            .security-notice {
                background-color: #fff3cd;
                border-left: 4px solid #ffc107;
                padding: 15px;
                margin: 25px 0;
                border-radius: 0 4px 4px 0;
            }
            .security-notice p {
                font-size: 14px;
                color: #856404;
                margin: 0;
            }
            @media only screen and (max-width: 600px) {
                .email-container {
                    margin: 0;
                    border-radius: 0;
                }
                .content {
                    padding: 30px 20px;
                }
                .header {
                    padding: 25px 20px;
                }
                .cta-button {
                    padding: 12px 25px;
                    font-size: 15px;
                }
            }
        </style>
    </head>
    <body>
        <div class="email-container">
            <!-- Header with Logo -->
            <div class="header">
                <img src="https://gennextupload.s3.ap-south-1.amazonaws.com/eits/images/1757317460858-aparatmenttimeslogo.png" alt="Apartment Times Logo" class="logo">
                <h1 class="header-text">Account Activation Required</h1>
            </div>
            
            <!-- Main Content -->
            <div class="content">
                <h2 class="greeting">Hello ${userName}!</h2>
                
                <p class="message">
                    We noticed you tried to log in to your Apartment Times account, but your email address hasn't been verified yet. 
                    For your security and to access all features, please activate your account first.
                </p>
                
                <div class="cta-container">
                    <a href="${activationUrl}" class="cta-button">Activate My Account</a>
                </div>
                
                <div class="security-notice">
                    <p><strong>Important:</strong> This activation link will expire in 24 hours. If you didn't try to log in to Apartment Times, please ignore this email and consider changing your password.</p>
                </div>
                
                <div class="alternative-link">
                    <p>If the button above doesn't work, you can copy and paste the following link into your browser:</p>
                    <p><a href="${activationUrl}">${activationUrl}</a></p>
                </div>
                
                <p class="message" style="margin-top: 30px;">
                    Once your account is activated, you'll be able to:
                </p>
                <ul style="margin: 15px 0 0 20px; color: #555;">
                    <li style="margin-bottom: 8px;">Securely access your account</li>
                    <li style="margin-bottom: 8px;">Browse and search for apartments</li>
                    <li style="margin-bottom: 8px;">Save your favorite properties</li>
                    <li style="margin-bottom: 8px;">Get personalized recommendations</li>
                    <li style="margin-bottom: 8px;">Connect with verified property owners</li>
                </ul>
                
                <p class="message" style="margin-top: 25px; font-size: 14px; color: #777;">
                    After activation, you can return to the login page to access your account.
                </p>
            </div>
            
            <!-- Footer -->
            <div class="footer">
                <p class="footer-text">
                    <strong>Apartment Times</strong> - Your trusted partner in finding the perfect home
                </p>
                <p class="footer-text">
                    Need help? Contact our support team at <a href="mailto:support@apartmenttimes.com">support@apartmenttimes.com</a>
                </p>
                <div class="social-links">
                    <a href="#">Privacy Policy</a> |
                    <a href="#">Terms of Service</a> |
                    <a href="#">Contact Us</a>
                </div>
                <p class="footer-text" style="margin-top: 15px; font-size: 12px;">
                    © 2025 Apartment Times. All rights reserved.
                </p>
            </div>
        </div>
    </body>
    </html>
  `;
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate request body
    const validatedData = loginSchema.parse(body);

    // Find user
    const user = await findUserByEmail(validatedData.email);
    if (!user) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 });
    }

    if (!user.emailVerified) {
      const verificationToken = await generateEmailVerificationToken(user.email);
      
      if (verificationToken) {
        const emailVerificationUrl = `${process.env.NEXT_PUBLIC_BASE_URL}${process.env.NEXT_PUBLIC_EMAIL_VERIFICATION_ENDPOINT}`;
        const url = `${emailVerificationUrl}?token=${verificationToken.token}`;
        
        // Use the professional email template
        const emailContent = createActivationEmailTemplate(url, user.name);
        
        await sendEmail(
          "Apartment Times",
          verificationToken.email,
          "🔐 Account Activation Required - Apartment Times",
          emailContent
        );
        
        return Response.json(
          { 
            error: "Email verification required", 
            message: "Your account needs to be activated. We've sent a new activation email to your inbox." 
          },
          { status: 403 }
        );    
      }
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(
      validatedData.password,
      user.password!
    );

    if (!isPasswordValid) {
      return Response.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Create JWT token
    const token = await new SignJWT({ userId: user.id })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("24h")
      .sign(new TextEncoder().encode(process.env.JWT_SECRET));

    // Set cookie
    (
      await // Set cookie
      cookies()
    ).set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24, // 24 hours
    });

    // Remove password from response
    const { password, ...userWithoutPassword } = user;

    return Response.json({
      message: "Login successful",
      user: userWithoutPassword,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return Response.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }

    console.error("Login error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
// /* eslint-disable @typescript-eslint/no-unused-vars */


// import { findUserByEmail } from "@/actions/user";
// import { sendEmail } from "@/lib/mailer";
// import { generateEmailVerificationToken } from "@/lib/token";
// import bcrypt from "bcryptjs";
// import { SignJWT } from "jose";
// import { cookies } from "next/headers";
// import { NextRequest } from "next/server";
// import { z } from "zod";

// const loginSchema = z.object({
//   email: z.string().email("Invalid email format"),
//   password: z.string(),
// });

// export async function POST(request: NextRequest) {
//   try {
//     const body = await request.json();

//     // Validate request body
//     const validatedData = loginSchema.parse(body);

//     // Find user
//     const user = await findUserByEmail(validatedData.email);
//     if (!user) {
//       return Response.json({ error: "Invalid credentials" }, { status: 401 });
//     }

// if (!user.emailVerified) {
//     const verificationToken = await generateEmailVerificationToken(user.email);
    
//     if (verificationToken) {
//       const emailVerificationUrl = `${process.env.NEXT_PUBLIC_BASE_URL}${process.env.NEXT_PUBLIC_EMAIL_VERIFICATION_ENDPOINT}`;
//       const url = `${emailVerificationUrl}?token=${verificationToken.token}`;
      
//       await sendEmail(
//         "Apartment Times",
//         verificationToken.email,
//         "Activate your account",
//         `<p>Click <a href="${url}">here</a> to activate your account.</p>`
//       );
      
//     return Response.json(
//         { error: "Invalid input", message: "Email Verification Token send to your Gmail" },
//         { status: 400 }
//       );    }
//   }
//     // Verify password
//     const isPasswordValid = await bcrypt.compare(
//       validatedData.password,
//       user.password!
//     );

//     if (!isPasswordValid) {
//       return Response.json({ error: "Invalid credentials" }, { status: 401 });
//     }

//     // Create JWT token
//     const token = await new SignJWT({ userId: user.id })
//       .setProtectedHeader({ alg: "HS256" })
//       .setExpirationTime("24h")
//       .sign(new TextEncoder().encode(process.env.JWT_SECRET));

//     // Set cookie
//     (
//       await // Set cookie
//       cookies()
//     ).set("auth-token", token, {
//       httpOnly: true,
//       secure: process.env.NODE_ENV === "production",
//       sameSite: "strict",
//       maxAge: 60 * 60 * 24, // 24 hours
//     });

//     // Remove password from response
//     const { password, ...userWithoutPassword } = user;

//     return Response.json({
//       message: "Login successful",
//       user: userWithoutPassword,
//     });
//   } catch (error) {
//     if (error instanceof z.ZodError) {
//       return Response.json(
//         { error: "Invalid input", details: error.errors },
//         { status: 400 }
//       );
//     }

//     console.error("Login error:", error);
//     return Response.json({ error: "Internal server error" }, { status: 500 });
//   }
// }
