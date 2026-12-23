"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Coins,
  FileCheck2,
  ShieldAlert,
  UserCheck,
  Users,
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
import { INTERNATIONAL_COUNTRIES, formatMoney } from "@/data/currencies";
import { PLATFORM_MONTHLY_SERIES } from "@/data/mock-wallet-data";
import { useDemoPlatform } from "@/context/prototype-state";
import { formatNumber } from "@/lib/utils";

function getCountryName(code: string): string {
  return (
    INTERNATIONAL_COUNTRIES.find(
      (c) => c.code.toUpperCase() === code.toUpperCase()
    )?.name ?? code.toUpperCase()
  );
}

export function AdminDashboardClient() {
  const { snapshot } = useDemoPlatform();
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
      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-medium text-[#697386]">
              <span>Registered Accounts</span>
              <Users className="h-4 w-4 text-[#0066ff]" />
            </div>
            <p className="font-mono text-2xl font-bold text-[#0a2540]">
              {formatNumber(stats.totalUsers)}
            </p>
            <p className="text-xs text-[#697386]">
              {stats.activeUsers} active · {stats.pendingUsers} pending ·{" "}
              {stats.suspendedUsers} suspended
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-medium text-[#697386]">
              <span>Pending KYC Reviews</span>
              <FileCheck2 className="h-4 w-4 text-amber-600" />
            </div>
            <p className="font-mono text-2xl font-bold text-amber-700">
              {stats.pendingKycCount}
            </p>
            <Button asChild variant="ghost" size="sm" className="px-0 h-auto text-xs text-[#0066ff]">
              <Link href="/admin/kyc">Open KYC Queue →</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-medium text-[#697386]">
              <span>Pending Crypto Hashes</span>
              <ShieldAlert className="h-4 w-4 text-[#0066ff]" />
            </div>
            <p className="font-mono text-2xl font-bold text-[#0066ff]">
              {stats.pendingCryptoCount}
            </p>
            <Button asChild variant="ghost" size="sm" className="px-0 h-auto text-xs text-[#0066ff]">
              <Link href="/admin/activations">Review Activations →</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-medium text-[#697386]">
              <span>Demo USD Liquidity</span>
              <Coins className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="font-mono text-2xl font-bold text-[#0a2540]">
              {formatMoney(stats.totalDemoUsd, "USD")}
            </p>
            <Button asChild variant="ghost" size="sm" className="px-0 h-auto text-xs text-[#0066ff]">
              <Link href="/admin/wallets">Manage Wallets →</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <AdminPlatformCharts
        monthlySeries={PLATFORM_MONTHLY_SERIES}
        countrySeries={countrySeries}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#e2e8f0]">
            <div>
              <CardTitle>Recent Registered Users</CardTitle>
              <CardDescription>Newest member accounts in IndexedDB</CardDescription>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href="/admin/users">
                Manage All Users
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#e2e8f0]">
            {snapshot.users.slice(0, recentLimit).map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-xs"
              >
                <div>
                  <p className="font-bold text-[#0a2540]">{u.fullName}</p>
                  <p className="font-mono text-[#64748b]">{u.email}</p>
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

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#e2e8f0]">
            <div>
              <CardTitle>Latest Audit Events</CardTitle>
              <CardDescription>Real-time governance log</CardDescription>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link href="/admin/audit-logs">View Full Log</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#e2e8f0]">
            {snapshot.auditLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="px-5 py-3.5 text-xs space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#0a2540]">{log.action}</span>
                  <span className="text-[11px] text-[#64748b]">
                    {new Date(log.createdAt).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-[#425466]">{log.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick Admin Workflows */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Button asChild variant="outline" className="h-auto py-3 px-4 justify-start gap-3 bg-white">
          <Link href="/admin/kyc">
            <UserCheck className="h-5 w-5 text-[#0066ff]" />
            <div className="text-left">
              <p className="text-xs font-bold text-[#0a2540]">Review KYC Queue</p>
              <p className="text-[11px] text-[#64748b]">{stats.pendingKycCount} pending decisions</p>
            </div>
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-auto py-3 px-4 justify-start gap-3 bg-white">
          <Link href="/admin/cryptocurrencies">
            <Coins className="h-5 w-5 text-[#0066ff]" />
            <div className="text-left">
              <p className="text-xs font-bold text-[#0a2540]">20 Cryptocurrencies</p>
              <p className="text-[11px] text-[#64748b]">Enable or pause supported coins</p>
            </div>
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-auto py-3 px-4 justify-start gap-3 bg-white">
          <Link href="/admin/notifications">
            <ShieldAlert className="h-5 w-5 text-[#0066ff]" />
            <div className="text-left">
              <p className="text-xs font-bold text-[#0a2540]">Broadcast Alerts</p>
              <p className="text-[11px] text-[#64748b]">Send notices &amp; resolve tickets</p>
            </div>
          </Link>
        </Button>
      </div>
    </AdminPortalShell>
  );
}
