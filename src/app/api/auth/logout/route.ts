import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/db";
import {
  destroyCurrentSession,
  SESSION_COOKIE_NAME,
} from "@/lib/security/auth";
import { verifySameOrigin } from "@/lib/security/csrf";
import { getClientIp } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const csrfError = verifySameOrigin(request);
  if (csrfError) return csrfError;

  const { userId } = await destroyCurrentSession();
  if (userId && isDatabaseConfigured()) {
    await prisma.auditLog
      .create({
        data: {
          userId,
          action: "USER_LOGOUT",
          description: "User signed out and revoked server-side session.",
          ipAddress: getClientIp(request),
        },
      })
      .catch(() => {});
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
