import { NextResponse } from "next/server";

/**
 * Stage 2 Zero-Config Demo Proxy:
 * Pass-through routing so client-side IndexedDB demo sessions hydrate cleanly
 * without requiring server database cookies.
 */
export function proxy() {
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/wallet/:path*", "/kyc/:path*", "/admin/:path*"],
};
