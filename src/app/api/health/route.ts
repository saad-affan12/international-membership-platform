import { NextResponse } from "next/server";
import { assertDatabaseReady, isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        database: "not_configured",
        message:
          "DATABASE_URL is not set. Copy .env.example to .env, start PostgreSQL, and run Prisma migrations.",
      },
      { status: 503 }
    );
  }

  try {
    await assertDatabaseReady();
    return NextResponse.json({
      ok: true,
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
