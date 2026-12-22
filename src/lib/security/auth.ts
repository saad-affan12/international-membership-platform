import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import { generateOpaqueToken, hashToken } from "@/lib/security/tokens";

export const SESSION_COOKIE_NAME = "vl_session";

export interface AuthenticatedSession {
  sessionId: string;
  userId: string;
  email: string;
  fullName: string;
  role: "USER" | "ADMIN";
  accountStatus: "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED";
  emailVerified: boolean;
}

export function isHttpsCookieRequest(request?: Request): boolean {
  if (!request) {
    return (
      process.env.NODE_ENV === "production" &&
      Boolean(process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://"))
    );
  }
  const proto = request.headers.get("x-forwarded-proto");
  return request.url.startsWith("https://") || proto === "https";
}

export async function createServerSession(params: {
  userId: string;
  rememberMe: boolean;
  ipAddress: string;
  userAgent: string;
}): Promise<{ rawToken: string; expiresAt: Date; maxAgeSeconds: number }> {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const maxAgeSeconds = params.rememberMe
    ? 60 * 60 * 24 * 30 // 30 days
    : 60 * 60 * 12; // 12 hours
  const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000);

  await prisma.session.create({
    data: {
      userId: params.userId,
      tokenHash,
      expiresAt,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent.slice(0, 250),
    },
  });

  return { rawToken, expiresAt, maxAgeSeconds };
}

export async function getCurrentAuthSession(): Promise<AuthenticatedSession | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  try {
    const tokenHash = hashToken(rawToken);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            accountStatus: true,
            emailVerified: true,
          },
        },
      },
    });

    if (!session) {
      return null;
    }

    if (session.expiresAt <= new Date()) {
      await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      return null;
    }

    if (session.user.accountStatus === "SUSPENDED") {
      return null;
    }

    return {
      sessionId: session.id,
      userId: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      role: session.user.role,
      accountStatus: session.user.accountStatus,
      emailVerified: session.user.emailVerified,
    };
  } catch {
    return null;
  }
}

export async function destroyCurrentSession(): Promise<{ userId: string | null }> {
  if (!isDatabaseConfigured()) {
    return { userId: null };
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return { userId: null };
  }

  try {
    const tokenHash = hashToken(rawToken);
    const existing = await prisma.session.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true },
    });
    if (existing) {
      await prisma.session.delete({ where: { id: existing.id } });
      return { userId: existing.userId };
    }
  } catch {
    // ignore cleanup failures
  }
  return { userId: null };
}

export async function requireUserSession(
  redirectTarget: string = "/dashboard"
): Promise<AuthenticatedSession> {
  if (!isDatabaseConfigured()) {
    redirect(`/login?error=db_not_configured&next=${encodeURIComponent(redirectTarget)}`);
  }
  const session = await getCurrentAuthSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(redirectTarget)}`);
  }
  return session;
}

export async function requireAdminSession(): Promise<AuthenticatedSession> {
  const session = await requireUserSession("/admin");
  if (session.role !== "ADMIN") {
    redirect("/dashboard?error=admin_required");
  }
  return session;
}

export async function requireApiUser(): Promise<
  | { ok: true; session: AuthenticatedSession }
  | { ok: false; response: NextResponse }
> {
  if (!isDatabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            "PostgreSQL is not configured. Set DATABASE_URL in .env and run database migrations.",
        },
        { status: 503 }
      ),
    };
  }

  const session = await getCurrentAuthSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }

  return { ok: true, session };
}

export async function requireApiAdmin(): Promise<
  | { ok: true; session: AuthenticatedSession }
  | { ok: false; response: NextResponse }
> {
  const auth = await requireApiUser();
  if (!auth.ok) return auth;

  if (auth.session.role !== "ADMIN") {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            "Forbidden: Administrator privileges are required to access this endpoint.",
        },
        { status: 403 }
      ),
    };
  }

  return auth;
}
