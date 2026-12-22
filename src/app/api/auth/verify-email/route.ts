import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import { hashToken } from "@/lib/security/tokens";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifySameOrigin } from "@/lib/security/csrf";

const verifySchema = z.object({
  token: z.string().trim().min(16, "Invalid verification token."),
});

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "PostgreSQL is not configured." },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit(`verify-email:${ip}`, 15, 15 * 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please wait and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid token." },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(parsed.data.token);
    const record = await prisma.emailVerificationToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record) {
      return NextResponse.json(
        { error: "Verification token is invalid or unrecognized." },
        { status: 400 }
      );
    }

    if (record.usedAt) {
      return NextResponse.json(
        { error: "This verification link has already been used." },
        { status: 400 }
      );
    }

    if (record.expiresAt <= new Date()) {
      return NextResponse.json(
        { error: "This verification link has expired. Request a new link on the login screen." },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.emailVerificationToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      });

      await tx.user.update({
        where: { id: record.userId },
        data: {
          emailVerified: true,
          accountStatus:
            record.user.accountStatus === "PENDING_VERIFICATION"
              ? "ACTIVE"
              : record.user.accountStatus,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: record.userId,
          action: "EMAIL_VERIFIED",
          description: `Verified email address for ${record.user.email}.`,
          ipAddress: ip,
        },
      });
    });

    return NextResponse.json({
      ok: true,
      email: record.user.email,
      message: "Email address verified successfully. You can now sign in.",
    });
  } catch (err) {
    console.error("Email verification error:", err);
    return NextResponse.json(
      { error: "Unable to verify email right now." },
      { status: 500 }
    );
  }
}
