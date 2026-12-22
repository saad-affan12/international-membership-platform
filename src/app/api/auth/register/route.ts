import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import { hashPassword } from "@/lib/security/password";
import { generateOpaqueToken, hashToken } from "@/lib/security/tokens";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { registerInputSchema } from "@/lib/validation/auth-schemas";

function generateWalletNumber(): string {
  const digits = Math.floor(100000 + Math.random() * 899999);
  return `WLT-USD-${digits}`;
}

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "PostgreSQL is not configured. Configure DATABASE_URL in .env and run migrations before registering users.",
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit(`register:${ip}`, 10, 15 * 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  try {
    const body = await request.json();
    const parsed = registerInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Validation failed.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const existing = await prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email address already exists." },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(input.password);
    const rawVerifyToken = generateOpaqueToken(32);
    const tokenHash = hashToken(rawVerifyToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    const walletNumber = generateWalletNumber();
    const txRef = `DEMO-WELCOME-${Date.now().toString().slice(-6)}`;

    const createdUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          fullName: input.fullName,
          email: input.email,
          phone: input.phone,
          country: input.country.toUpperCase(),
          passwordHash,
          role: "USER",
          accountStatus: "PENDING_VERIFICATION",
          emailVerified: false,
          profile: {
            create: {
              country: input.country.toUpperCase(),
            },
          },
          wallet: {
            create: {
              walletNumber,
              currency: "USD",
              demoBalance: 1000.0,
            },
          },
          kycApplications: {
            create: {
              verificationStatus: "NOT_SUBMITTED",
            },
          },
          transactions: {
            create: {
              transactionType: "DEMO_TOPUP",
              amount: 1000.0,
              currency: "USD",
              status: "SETTLED",
              reference: txRef,
              description: "Welcome simulated USD demo allocation",
            },
          },
          emailVerificationTokens: {
            create: {
              tokenHash,
              expiresAt,
            },
          },
          auditLogs: {
            create: {
              action: "USER_REGISTERED",
              description: `Registered account (${input.email}) from ${input.country.toUpperCase()}.`,
              ipAddress: ip,
            },
          },
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          accountStatus: true,
          emailVerified: true,
        },
      });
      return user;
    });

    const isDev = process.env.NODE_ENV !== "production";
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3006";

    return NextResponse.json(
      {
        ok: true,
        user: createdUser,
        message:
          "Registration successful. Verify your email before signing in.",
        ...(isDev
          ? {
              devVerificationUrl: `${baseUrl}/verify-email?token=${rawVerifyToken}`,
              devVerificationPath: `/verify-email?token=${rawVerifyToken}`,
            }
          : {}),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: "Unable to create account right now. Check PostgreSQL connection." },
      { status: 500 }
    );
  }
}
