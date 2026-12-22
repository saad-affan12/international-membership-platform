import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireApiAdmin } from "@/lib/security/auth";

export async function GET(request: Request) {
  const auth = await requireApiAdmin();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const pageSize = Math.min(50, Math.max(5, Number(searchParams.get("pageSize") ?? "15") || 15));
  const search = (searchParams.get("search") ?? "").trim();
  const status = (searchParams.get("status") ?? "ALL").toUpperCase();

  const where: Prisma.UserWhereInput = {};
  if (
    status === "ACTIVE" ||
    status === "PENDING_VERIFICATION" ||
    status === "SUSPENDED"
  ) {
    where.accountStatus = status;
  }
  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { wallet: { walletNumber: { contains: search, mode: "insensitive" } } },
    ];
  }

  const [
    totalMatched,
    users,
    totalUsers,
    activeUsers,
    suspendedUsers,
    pendingVerificationUsers,
    pendingKycCount,
    walletAggregate,
    recentTransactions,
    recentAuditLogs,
    countryCounts,
  ] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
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
        wallet: {
          select: {
            id: true,
            walletNumber: true,
            currency: true,
            demoBalance: true,
          },
        },
        kycApplications: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    prisma.user.count(),
    prisma.user.count({ where: { accountStatus: "ACTIVE" } }),
    prisma.user.count({ where: { accountStatus: "SUSPENDED" } }),
    prisma.user.count({ where: { accountStatus: "PENDING_VERIFICATION" } }),
    prisma.kycApplication.count({ where: { verificationStatus: "PENDING_REVIEW" } }),
    prisma.wallet.aggregate({ _sum: { demoBalance: true } }),
    prisma.transaction.findMany({
      orderBy: { createdAt: "desc" },
      take: 12,
      include: {
        user: { select: { fullName: true, email: true } },
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        user: { select: { email: true, role: true } },
      },
    }),
    prisma.user.groupBy({
      by: ["country"],
      _count: { country: true },
      orderBy: { _count: { country: "desc" } },
      take: 8,
    }),
  ]);

  return NextResponse.json({
    users: users.map((u) => ({
      ...u,
      wallet: u.wallet
        ? { ...u.wallet, demoBalance: Number(u.wallet.demoBalance) }
        : null,
    })),
    pagination: {
      total: totalMatched,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(totalMatched / pageSize)),
    },
    stats: {
      totalUsers,
      activeUsers,
      suspendedUsers,
      pendingVerificationUsers,
      pendingKycCount,
      totalDemoUsdBalance: Number(walletAggregate._sum.demoBalance ?? 0),
    },
    countryBreakdown: countryCounts.map((c) => ({
      countryCode: c.country,
      userCount: c._count.country,
    })),
    recentTransactions: recentTransactions.map((t) => ({
      ...t,
      amount: Number(t.amount),
    })),
    recentAuditLogs,
  });
}
