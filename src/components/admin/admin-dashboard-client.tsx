"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronRight,
  Coins,
  FileCheck2,
  ShieldAlert,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import { AdminPortalShell } from "@/components/layout/admin-portal-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AdminPlatformCharts } from "@/components/charts/wallet-charts";
import { AnimatedMetricValue } from "@/components/motion/motion-primitives";
import { FlagIcon } from "@/components/ui/flag-icons";
import { INTERNATIONAL_COUNTRIES } from "@/data/currencies";
import { PLATFORM_MONTHLY_SERIES } from "@/data/mock-wallet-data";
import { useDemoPlatform } from "@/context/prototype-state";

function getCountryName(code: string): string {
  return (
    INTERNATIONAL_COUNTRIES.find(
      (c) => c.code.toUpperCase() === code.toUpperCase()
    )?.name ?? code.toUpperCase()
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "VL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AdminDashboardClient() {
  const { snapshot, formatTimestamp } = useDemoPlatform();
  const [recentLimit] = useState(6);

  const stats = useMemo(() => {
    const totalUsers = snapshot.users.length;
    const activeUsers = snapshot.users.filter((u) => u.accountStatus === "ACTIVE").length;
    const pendingUsers = snapshot.users.filter(
      (u) => u.accountStatus === "PENDING_VERIFICATION"
    ).length;
    const suspendedUsers = snapshot.users.filter(
      (u) => u.accountStatus === "SUSPENDED"
    ).length;
    const pendingKycCount = snapshot.kycApplications.filter(
      (k) => k.verificationStatus === "PENDING_REVIEW"
    ).length;
    const pendingCryptoCount = snapshot.cryptoSubmissions.filter(
      (c) => c.status === "PENDING_MANUAL_REVIEW"
    ).length;
    const totalDemoUsd = snapshot.wallets.reduce((sum, w) => sum + w.demoBalance, 0);
    return {
      totalUsers,
      activeUsers,
      pendingUsers,
      suspendedUsers,
      pendingKycCount,
      pendingCryptoCount,
      totalDemoUsd,
    };
  }, [snapshot]);

  const countrySeries = useMemo(() => {
    const map = new Map<string, number>();
    for (const u of snapshot.users) {
      map.set(u.country, (map.get(u.country) ?? 0) + 1);
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([countryCode, userCount]) => ({
        countryCode,
        countryName: getCountryName(countryCode),
        userCount,
      }));
  }, [snapshot.users]);

  return (
    <AdminPortalShell
      title="Admin Overview"
      subtitle="Executive metrics, user distribution, compliance queues, and audit stream across the local Demo Repository."
    >
      {/* Top 4 Executive KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* KPI 1: Registered Accounts */}
        <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-2xs transition-all hover:border-[#cbd5e1] hover:shadow-md">
          <div className="h-1 w-full bg-[#0066ff]" />
          <div className="p-5 space-y-3 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                  Registered Accounts
                </p>
                <p className="mt-1.5 font-mono text-3xl font-extrabold tracking-tight text-[#0a2540] tabular-nums">
                  <AnimatedMetricValue value={stats.totalUsers} decimals={0} />
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eff6ff] text-[#0066ff] border border-[#dbeafe]">
                <Users className="h-5 w-5" />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
                {stats.activeUsers} active
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                {stats.pendingUsers} pending
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-[#64748b]">
                {stats.suspendedUsers} suspended
              </span>
            </div>
          </div>
          <Link
            href="/admin/users"
            className="flex items-center justify-between border-t border-[#f1f5f9] bg-[#f8fafd] px-5 py-2.5 text-xs font-semibold text-[#0066ff] transition-colors group-hover:bg-[#eff6ff]"
          >
            <span>Manage Member Directory</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* KPI 2: Pending KYC Reviews */}
        <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-2xs transition-all hover:border-[#cbd5e1] hover:shadow-md">
          <div className="h-1 w-full bg-amber-500" />
          <div className="p-5 space-y-3 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                  Pending KYC Reviews
                </p>
                <p className="mt-1.5 font-mono text-3xl font-extrabold tracking-tight text-[#0a2540] tabular-nums">
                  <AnimatedMetricValue value={stats.pendingKycCount} decimals={0} />
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                <FileCheck2 className="h-5 w-5" />
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px]">
              <Badge variant={stats.pendingKycCount > 0 ? "warning" : "success"}>
                {stats.pendingKycCount > 0 ? "Action Required" : "Queue Clear"}
              </Badge>
              <span className="text-[#64748b]">Identity &amp; residence check</span>
            </div>
          </div>
          <Link
            href="/admin/kyc"
            className="flex items-center justify-between border-t border-[#f1f5f9] bg-[#f8fafd] px-5 py-2.5 text-xs font-semibold text-[#0066ff] transition-colors group-hover:bg-[#eff6ff]"
          >
            <span>Open KYC Queue</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* KPI 3: Pending Crypto Hashes */}
        <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-2xs transition-all hover:border-[#cbd5e1] hover:shadow-md">
          <div className="h-1 w-full bg-indigo-600" />
          <div className="p-5 space-y-3 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                  Pending Crypto Hashes
                </p>
                <p className="mt-1.5 font-mono text-3xl font-extrabold tracking-tight text-[#0a2540] tabular-nums">
                  <AnimatedMetricValue value={stats.pendingCryptoCount} decimals={0} />
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200">
                <ShieldAlert className="h-5 w-5" />
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px]">
              <Badge variant={stats.pendingCryptoCount > 0 ? "blue" : "success"}>
                {stats.pendingCryptoCount > 0 ? "Manual Verification" : "All Verified"}
              </Badge>
              <span className="text-[#64748b]">20 supported assets</span>
            </div>
          </div>
          <Link
            href="/admin/activations"
            className="flex items-center justify-between border-t border-[#f1f5f9] bg-[#f8fafd] px-5 py-2.5 text-xs font-semibold text-[#0066ff] transition-colors group-hover:bg-[#eff6ff]"
          >
            <span>Review Activations</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* KPI 4: Demo USD Liquidity */}
        <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-2xs transition-all hover:border-[#cbd5e1] hover:shadow-md">
          <div className="h-1 w-full bg-emerald-600" />
          <div className="p-5 space-y-3 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                  Demo USD Liquidity
                </p>
                <p className="mt-1.5 font-mono text-2xl sm:text-[1.7rem] font-extrabold tracking-tight text-[#0a2540] tabular-nums">
                  <AnimatedMetricValue
                    value={stats.totalDemoUsd}
                    prefix="$"
                    decimals={2}
                  />
                </p>
              </div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
                <Wallet className="h-5 w-5" />
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px]">
              <Badge variant="success">USD Ledger</Badge>
              <span className="text-[#64748b]">
                Across {snapshot.wallets.length} member wallets
              </span>
            </div>
          </div>
          <Link
            href="/admin/wallets"
            className="flex items-center justify-between border-t border-[#f1f5f9] bg-[#f8fafd] px-5 py-2.5 text-xs font-semibold text-[#0066ff] transition-colors group-hover:bg-[#eff6ff]"
          >
            <span>Manage Wallets</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      {/* Analytics Row */}
      <AdminPlatformCharts
        monthlySeries={PLATFORM_MONTHLY_SERIES}
        countrySeries={countrySeries}
      />

      {/* Lower Directory & Audit Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#e2e8f0] bg-[#f8fafd]/60">
            <div>
              <CardTitle>Recent Registered Users</CardTitle>
              <CardDescription>Newest member accounts in local repository</CardDescription>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href="/admin/users">
                Manage All Users
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#f1f5f9]">
            {snapshot.users.slice(0, recentLimit).map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs transition-colors hover:bg-[#f8fafd]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0a2540] font-mono text-[11px] font-bold text-white">
                    {getInitials(u.fullName)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-bold text-[#0a2540]">{u.fullName}</p>
                      <FlagIcon
                        countryCode={u.country}
                        className="h-3.5 w-4.5 rounded-[2px] shrink-0"
                      />
                    </div>
                    <p className="truncate font-mono text-[11px] text-[#64748b]">
                      {u.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      u.accountStatus === "ACTIVE"
                        ? "success"
                        : u.accountStatus === "SUSPENDED"
                        ? "danger"
                        : "warning"
                    }
                  >
                    {u.accountStatus}
                  </Badge>
                  <Badge variant={u.role === "ADMIN" ? "navy" : "neutral"}>
                    {u.role}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#e2e8f0] bg-[#f8fafd]/60">
            <div>
              <CardTitle>Latest Audit Events</CardTitle>
              <CardDescription>Real-time governance log</CardDescription>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href="/admin/audit-logs">View Full Log</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#f1f5f9]">
            {snapshot.auditLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="px-5 py-3.5 text-xs space-y-1 transition-colors hover:bg-[#f8fafd]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#0a2540]">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        log.actorRole === "ADMIN" ? "bg-[#0066ff]" : "bg-emerald-500"
                      }`}
                    />
                    {log.action}
                  </span>
                  <span className="font-mono text-[10px] text-[#64748b]">
                    {formatTimestamp(log.createdAt)}
                  </span>
                </div>
                <p className="leading-relaxed text-[#425466]">{log.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick Admin Workflows */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/admin/kyc"
          className="group flex items-center justify-between gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-2xs transition-all hover:border-[#0066ff] hover:shadow-md"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0a2540]">Review KYC Queue</p>
              <p className="text-[11px] text-[#64748b]">
                {stats.pendingKycCount} pending compliance decisions
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-[#94a3b8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0066ff]" />
        </Link>

        <Link
          href="/admin/cryptocurrencies"
          className="group flex items-center justify-between gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-2xs transition-all hover:border-[#0066ff] hover:shadow-md"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eff6ff] text-[#0066ff] border border-[#dbeafe]">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0a2540]">20 Cryptocurrencies</p>
              <p className="text-[11px] text-[#64748b]">
                Enable or pause supported coins
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-[#94a3b8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0066ff]" />
        </Link>

        <Link
          href="/admin/notifications"
          className="group flex items-center justify-between gap-3 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-2xs transition-all hover:border-[#0066ff] hover:shadow-md"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0a2540]">Broadcast Alerts</p>
              <p className="text-[11px] text-[#64748b]">
                Send notices &amp; resolve support tickets
              </p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-[#94a3b8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0066ff]" />
        </Link>
      </div>
    </AdminPortalShell>
  );
}
