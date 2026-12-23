import { NextResponse } from "next/server";
import { assertDatabaseReady, isDatabaseConfigured } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requireDb = searchParams.get("requireDb") === "1";

  if (!isDatabaseConfigured()) {
    if (requireDb) {
      return NextResponse.json(
        {
          ok: false,
          database: "not_configured",
          message:
            "DATABASE_URL is not set. Zero-Config Demo Mode runs locally via browser IndexedDB.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: "zero-config-demo",
      persistence: "browser-indexeddb",
      database: "not_configured",
      timestamp: new Date().toISOString(),
    });
  }

  try {
    await assertDatabaseReady();
    return NextResponse.json({
      ok: true,
      mode: "postgresql",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        database: "unreachable",
        message:
          "Cannot connect to PostgreSQL. Verify PostgreSQL is running and DATABASE_URL is valid.",
      },
      { status: 503 }
    );
  }
}
