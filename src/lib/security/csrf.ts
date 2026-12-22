import { NextResponse } from "next/server";

/**
 * Verifies same-origin requests on state-changing API routes (POST, PATCH, DELETE)
 * as defense-in-depth alongside SameSite=Lax HTTP-only session cookies.
 */
export function verifySameOrigin(request: Request): NextResponse | null {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");

  if (!origin || !host) {
    return null;
  }

  try {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      return NextResponse.json(
        { error: "Cross-origin request rejected by CSRF guard." },
        { status: 403 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request Origin header." },
      { status: 403 }
    );
  }
  return null;
}
