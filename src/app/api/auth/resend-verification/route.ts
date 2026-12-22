import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import { generateOpaqueToken, hashToken } from "@/lib/security/tokens";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifySameOrigin } from "@/lib/security/csrf";

const schema = z.object({
  email: z.string().trim().email().toLowerCase(),
});

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "PostgreSQL is not configured." }, { status: 503 });
  }

  const ip = getClientIp(request);
  const rate = checkRateLimit(`resend-verify:${ip}`, 5, 15 * 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many resend requests. Please wait." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true, email: true, emailVerified: true },
    });

    const isDev = process.env.NODE_ENV !== "production";
    if (!user || user.emailVerified) {
      return NextResponse.json({
        ok: true,
        message: "If an unverified account matches this email, a verification link was generated.",
      });
    }

    const rawToken = generateOpaqueToken(32);
    const tokenHash = hashToken(rawToken);
    await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });

    return NextResponse.json({
      ok: true,
      message: "Verification link generated.",
      ...(isDev ? { devVerificationPath: `/verify-email?token=${rawToken}` } : {}),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to resend verification link." },
      { status: 500 }
    );
  }
}
