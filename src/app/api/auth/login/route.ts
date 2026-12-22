import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import { verifyPassword } from "@/lib/security/password";
import {
  createServerSession,
  isHttpsCookieRequest,
  SESSION_COOKIE_NAME,
} from "@/lib/security/auth";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { verifySameOrigin } from "@/lib/security/csrf";
import { loginInputSchema } from "@/lib/validation/auth-schemas";

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "PostgreSQL is not configured. Set DATABASE_URL in .env, start PostgreSQL, and run migrations.",
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);

  try {
    const body = await request.json();
    const parsed = loginInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login credentials." },
        { status: 400 }
      );
    }

    const { email, password, rememberMe } = parsed.data;
    const rate = checkRateLimit(`login:${ip}:${email}`, 10, 15 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
        },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        fullName: true,
        email: true,
        passwordHash: true,
        role: true,
        accountStatus: true,
        emailVerified: true,
      },
    });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid email address or password." },
        { status: 401 }
      );
    }

    if (user.accountStatus === "SUSPENDED") {
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: "LOGIN_BLOCKED_SUSPENDED",
          description: `Blocked sign-in attempt on suspended account (${user.email}).`,
          ipAddress: ip,
        },
      });
      return NextResponse.json(
        {
          error:
            "This account has been suspended by an administrator. Contact compliance for review.",
          code: "ACCOUNT_SUSPENDED",
        },
        { status: 403 }
      );
    }

    if (!user.emailVerified) {
      return NextResponse.json(
        {
          error:
            "Please verify your email address before signing in. Use the verification link from registration or request a new one below.",
          code: "EMAIL_NOT_VERIFIED",
        },
        { status: 403 }
      );
    }

    const { rawToken, maxAgeSeconds } = await createServerSession({
      userId: user.id,
      rememberMe,
      ipAddress: ip,
      userAgent: request.headers.get("user-agent") ?? "unknown",
    });

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "USER_LOGIN",
        description: `Signed in (${user.role}) via email and password.`,
        ipAddress: ip,
      },
    });

    const redirectTo = user.role === "ADMIN" ? "/admin" : "/dashboard";
    const response = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        accountStatus: user.accountStatus,
        emailVerified: user.emailVerified,
      },
      redirectTo,
    });

    response.cookies.set(SESSION_COOKIE_NAME, rawToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttpsCookieRequest(request),
      path: "/",
      maxAge: maxAgeSeconds,
    });

    return response;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now. Verify PostgreSQL connectivity." },
      { status: 500 }
    );
  }
}
