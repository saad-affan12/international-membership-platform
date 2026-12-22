import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/security/auth";

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const user = await prisma.user.findUnique({
    where: { id: auth.session.userId },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      country: true,
      role: true,
      accountStatus: true,
      emailVerified: true,
      createdAt: true,
      profile: true,
      wallet: true,
      kycApplications: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      transactions: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User record not found." }, { status: 404 });
  }

  return NextResponse.json({
    user: {
      ...user,
      wallet: user.wallet
        ? {
            ...user.wallet,
            demoBalance: Number(user.wallet.demoBalance),
          }
        : null,
      transactions: user.transactions.map((t) => ({
        ...t,
        amount: Number(t.amount),
      })),
    },
  });
}
