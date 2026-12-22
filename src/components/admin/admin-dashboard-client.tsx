"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Coins,
  Eye,
  RotateCcw,
  Search,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { PortalLayout } from "@/components/layout/portal-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { Modal, ModalContent } from "@/components/ui/modal";
import { NoticeBanner } from "@/components/ui/alert";
import { AdminPlatformCharts } from "@/components/charts/wallet-charts";
import {
  CryptoTokenIcon,
  NetworkBadge,
  WalletBrandIcon,
} from "@/components/ui/crypto-icons";
import { FlagIcon } from "@/components/ui/flag-icons";
import { INTERNATIONAL_COUNTRIES, formatMoney } from "@/data/currencies";
import {
  CRYPTO_ASSETS,
  SANDBOX_CRYPTO_PAYMENT_ROUTES,
  SUPPORTED_WALLETS,
} from "@/data/crypto-catalog";
import { PLATFORM_MONTHLY_SERIES } from "@/data/mock-wallet-data";
import { useDemoPlatform } from "@/context/prototype-state";
import type { DemoUserRecord } from "@/lib/repositories/demo-repository";
import { formatNumber } from "@/lib/utils";

type AdminTab = "users" | "kyc" | "transactions" | "crypto" | "audit";

function getCountryName(code: string): string {
  return (
    INTERNATIONAL_COUNTRIES.find(
      (c) => c.code.toUpperCase() === code.toUpperCase()
    )?.name ?? code.toUpperCase()
  );
}

export function AdminDashboardClient() {
  const {
    snapshot,
    currentUser,
    adminSetAccountStatus,
    adminReviewKyc,
    adminReviewCryptoActivation,
    adminAdjustUsdBalance,
    resetDemoDatabase,
  } = useDemoPlatform();

  const [activeTab, setActiveTab] = useState<AdminTab>("users");
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  // Modals
  const [inspectedUserId, setInspectedUserId] = useState<string | null>(null);
  const [rejectingUser, setRejectingUser] = useState<DemoUserRecord | null>(null);
  const [rejectionReason, setRejectionReason] = useState(
    "Document image blurry or expired (Demo)."
  );
  const [adjustingUser, setAdjustingUser] = useState<DemoUserRecord | null>(null);
  const [adjustDelta, setAdjustDelta] = useState("500");
  const [adjustReason, setAdjustReason] = useState("Demo administrative reconciliation");

  const userRows = useMemo(() => {
    return snapshot.users
      .map((u) => {
        const profile = snapshot.profiles.find((p) => p.userId === u.id) ?? null;
        const wallet = snapshot.wallets.find((w) => w.userId === u.id) ?? null;
        const kyc = snapshot.kycApplications.find((k) => k.userId === u.id) ?? null;
        return { user: u, profile, wallet, kyc };
      })
      .sort(
        (a, b) =>
          new Date(b.user.createdAt).getTime() -
          new Date(a.user.createdAt).getTime()
      );
  }, [snapshot.users, snapshot.profiles, snapshot.wallets, snapshot.kycApplications]);

  const filteredUsers = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    return userRows.filter(({ user, wallet }) => {
      if (statusFilter !== "ALL" && user.accountStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        user.fullName.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        (wallet?.walletNumber.toLowerCase().includes(q) ?? false)
      );
    });
  }, [userRows, searchInput, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedUsers = filteredUsers.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const kycQueue = useMemo(() => {
    const rank = (status: string) =>
      status === "PENDING_REVIEW" ? 0 : status === "REJECTED" ? 1 : status === "NOT_SUBMITTED" ? 2 : 3;
    return [...userRows].sort(
      (a, b) =>
        rank(a.kyc?.verificationStatus ?? "NOT_SUBMITTED") -
        rank(b.kyc?.verificationStatus ?? "NOT_SUBMITTED")
    );
  }, [userRows]);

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

  const inspectedRecord = useMemo(
    () => userRows.find((r) => r.user.id === inspectedUserId) ?? null,
    [userRows, inspectedUserId]
  );

  if (!currentUser) return null;

  async function handleStatusChange(
    userId: string,
    accountStatus: "ACTIVE" | "SUSPENDED" | "PENDING_VERIFICATION"
  ) {
    const res = await adminSetAccountStatus({ userId, accountStatus });
    if (!res.ok) {
      setFeedback({ tone: "danger", text: res.error ?? "Status update failed." });
    } else {
      setFeedback({
        tone: "success",
        text: `Updated account status to ${accountStatus} in IndexedDB and recorded audit entry.`,
      });
    }
  }

  async function handleApproveKyc(userId: string) {
    const res = await adminReviewKyc({ userId, decision: "APPROVED" });
    if (!res.ok) {
      setFeedback({ tone: "danger", text: res.error ?? "KYC approval failed." });
    } else {
      setFeedback({
        tone: "success",
        text: "KYC approved and demo account activated cleanly in IndexedDB!",
      });
    }
  }

  async function handleConfirmRejectKyc() {
    if (!rejectingUser) return;
    const res = await adminReviewKyc({
      userId: rejectingUser.id,
      decision: "REJECTED",
      rejectionReason,
    });
    setRejectingUser(null);
    if (!res.ok) {
      setFeedback({ tone: "danger", text: res.error ?? "Rejection failed." });
    } else {
      setFeedback({
        tone: "success",
        text: `KYC marked REJECTED with reason recorded in IndexedDB.`,
      });
    }
  }

  async function handleCryptoDecision(
    submissionId: string,
    decision: "ACTIVATED" | "REJECTED"
  ) {
    const res = await adminReviewCryptoActivation({
      submissionId,
      decision,
      note:
        decision === "ACTIVATED"
          ? "Manual demo hash verified"
          : "Simulated reference mismatch",
    });
    if (!res.ok) {
      setFeedback({ tone: "danger", text: res.error ?? "Action failed." });
    } else {
      setFeedback({
        tone: "success",
        text: `Crypto activation marked ${decision} in IndexedDB.`,
      });
    }
  }

  return (
    <PortalLayout
      title="Administrator Governance Console (Demo)"
      subtitle="Real-time IndexedDB user directory, KYC verification decisions, crypto hash approvals, transactions, and platform statistics."
    >
      {feedback && (
        <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>
      )}

      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-medium text-[#697386]">
              <span>Registered Demo Users</span>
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
              <UserCheck className="h-4 w-4 text-amber-600" />
            </div>
            <p className="font-mono text-2xl font-bold text-amber-700">
              {stats.pendingKycCount}
            </p>
            <p className="text-xs text-[#697386]">
              Ready for compliance decision
            </p>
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
            <p className="text-xs text-[#697386]">
              Manual DEMO verification queue
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-1">
            <div className="flex items-center justify-between text-xs font-medium text-[#697386]">
              <span>Demo USD Balances</span>
              <Coins className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="font-mono text-2xl font-bold text-[#0a2540]">
              {formatMoney(stats.totalDemoUsd, "USD")}
            </p>
            <p className="text-xs text-[#697386]">
              Aggregated IndexedDB demo liquidity
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <AdminPlatformCharts
        monthlySeries={PLATFORM_MONTHLY_SERIES}
        countrySeries={countrySeries}
      />

      {/* Tabs + Reset Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#e2e8f0] bg-white p-1.5 shadow-2xs">
          {(
            [
              ["users", `Users (${stats.totalUsers})`],
              ["kyc", `KYC Queue (${stats.pendingKycCount})`],
              ["transactions", `Transactions (${snapshot.transactions.length})`],
              ["crypto", `Crypto & Wallets (${stats.pendingCryptoCount})`],
              ["audit", `Audit Logs (${snapshot.auditLogs.length})`],
            ] as const
          ).map(([id, label]) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`relative z-0 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active ? "text-white" : "text-[#425466] hover:text-[#0a2540]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-lg bg-[#0066ff] shadow-xs"
                  />
                )}
                {label}
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={async () => {
            await resetDemoDatabase();
            setFeedback({
              tone: "success",
              text: "Reset local IndexedDB demo data to clean default seed accounts.",
            });
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </Button>
      </div>

      {/* TAB 1: User Management */}
      {activeTab === "users" && (
        <Card>
          <CardHeader className="border-b border-[#e3e8ee] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <CardTitle>Registered Demo User Directory</CardTitle>
              <CardDescription>
                Search users, inspect full profiles, adjust demo USD balances, or toggle account activation.
              </CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#697386]" />
                <Input
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search name, email, wallet ID..."
                  className="pl-9"
                />
              </div>
              <Select
                aria-label="Filter users by account status"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="sm:w-52"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="PENDING_VERIFICATION">
                  PENDING_VERIFICATION
                </option>
                <option value="SUSPENDED">SUSPENDED</option>
              </Select>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e3e8ee] bg-[#f6f9fc] text-[11px] font-semibold uppercase tracking-wider text-[#697386]">
                  <tr>
                    <th className="px-5 py-3">User &amp; Wallet</th>
                    <th className="px-5 py-3">Country</th>
                    <th className="px-5 py-3">Account &amp; KYC</th>
                    <th className="px-5 py-3 text-right">Demo Balance</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3e8ee]">
                  {pagedUsers.map(({ user, wallet, kyc }) => {
                    const kycState = kyc?.verificationStatus ?? "NOT_SUBMITTED";
                    const isSelf = user.id === currentUser.id;
                    return (
                      <tr key={user.id} className="hover:bg-[#f6f9fc]">
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-[#0a2540]">
                              {user.fullName}
                            </span>
                            <Badge variant={user.role === "ADMIN" ? "navy" : "neutral"}>
                              {user.role}
                            </Badge>
                          </div>
                          <p className="font-mono text-xs text-[#697386]">
                            {wallet?.walletNumber ?? "WLT-N/A"} · {user.email}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#425466]">
                          <span className="inline-flex items-center gap-2 font-medium text-[#0a2540]">
                            <FlagIcon countryCode={user.country} className="h-3.5 w-5" />
                            {getCountryName(user.country)}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex flex-wrap gap-1.5">
                            <Badge
                              variant={
                                user.accountStatus === "ACTIVE"
                                  ? "success"
                                  : user.accountStatus === "SUSPENDED"
                                  ? "danger"
                                  : "warning"
                              }
                            >
                              {user.accountStatus}
                            </Badge>
                            <Badge
                              variant={
                                kycState === "APPROVED"
                                  ? "success"
                                  : kycState === "REJECTED"
                                  ? "danger"
                                  : kycState === "PENDING_REVIEW"
                                  ? "warning"
                                  : "neutral"
                              }
                            >
                              KYC: {kycState}
                            </Badge>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#0a2540] tabular-nums">
                          {formatMoney(wallet?.demoBalance ?? 0, "USD")}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setInspectedUserId(user.id)}
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Profile
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setAdjustingUser(user);
                                setAdjustDelta("500");
                              }}
                            >
                              Adjust $
                            </Button>
                            {user.accountStatus !== "ACTIVE" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="accent"
                                onClick={() => handleStatusChange(user.id, "ACTIVE")}
                              >
                                Activate
                              </Button>
                            )}
                            {user.accountStatus !== "SUSPENDED" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                disabled={isSelf}
                                onClick={() =>
                                  handleStatusChange(user.id, "SUSPENDED")
                                }
                              >
                                Suspend
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-[#e3e8ee] px-5 py-3 text-xs text-[#64748b]">
              <span>
                Page <strong className="text-[#0a2540]">{safePage}</strong> of{" "}
                <strong className="text-[#0a2540]">{totalPages}</strong> (
                {filteredUsers.length} matching users)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 2: KYC Queue */}
      {activeTab === "kyc" && (
        <Card>
          <CardHeader className="border-b border-[#e3e8ee]">
            <CardTitle>Demo KYC Applications Review</CardTitle>
            <CardDescription>
              Approve KYC to verify compliance and activate pending user accounts, or reject with a clear reason.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#e3e8ee]">
            {kycQueue.map(({ user, kyc }) => {
              const status = kyc?.verificationStatus ?? "NOT_SUBMITTED";
              return (
                <div
                  key={user.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <FlagIcon countryCode={user.country} className="h-3.5 w-5" />
                      <span className="font-bold text-[#0a2540]">
                        {user.fullName}
                      </span>
                      <span className="font-mono text-xs text-[#697386]">
                        ({user.email})
                      </span>
                      <Badge
                        variant={
                          status === "APPROVED"
                            ? "success"
                            : status === "REJECTED"
                            ? "danger"
                            : status === "PENDING_REVIEW"
                            ? "warning"
                            : "neutral"
                        }
                      >
                        {status}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#425466]">
                      {getCountryName(user.country)} ·{" "}
                      {kyc?.documentType ?? "Not yet submitted"}{" "}
                      {kyc?.documentNumberMasked
                        ? `(${kyc.documentNumberMasked})`
                        : ""}
                    </p>
                    {(kyc?.idFileName || kyc?.proofOfAddressFileName) && (
                      <p className="font-mono text-[11px] text-[#697386]">
                        Demo Files: {kyc.idFileName} | {kyc.proofOfAddressFileName}
                      </p>
                    )}
                    {kyc?.rejectionReason && (
                      <p className="text-xs font-medium text-rose-700">
                        Rejection Reason: {kyc.rejectionReason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      variant="accent"
                      onClick={() => handleApproveKyc(user.id)}
                    >
                      <Check className="h-4 w-4" />
                      Approve KYC &amp; Activate
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setRejectingUser(user);
                        setRejectionReason(
                          kyc?.rejectionReason ??
                            "Document scan illegible or expired (Demo Review)."
                        );
                      }}
                    >
                      <X className="h-4 w-4 text-rose-600" />
                      Reject with Reason
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* TAB 3: Platform Transactions */}
      {activeTab === "transactions" && (
        <Card>
          <CardHeader className="border-b border-[#e3e8ee]">
            <CardTitle>Platform Demo Transactions (Double-Entry Ledger)</CardTitle>
            <CardDescription>
              Every user transfer, onboarding credit, and administrative adjustment recorded in IndexedDB.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e3e8ee] bg-[#f6f9fc] text-[11px] font-semibold uppercase tracking-wider text-[#697386]">
                  <tr>
                    <th className="px-5 py-3">Reference</th>
                    <th className="px-5 py-3">Member</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Description</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3e8ee]">
                  {snapshot.transactions.map((tx) => {
                    const owner = snapshot.users.find((u) => u.id === tx.userId);
                    return (
                      <tr key={tx.id} className="hover:bg-[#f6f9fc]">
                        <td className="px-5 py-3.5">
                          <p className="font-mono text-xs font-semibold text-[#0a2540]">
                            {tx.reference}
                          </p>
                          <p className="text-[11px] text-[#64748b]">
                            {new Date(tx.createdAt).toLocaleString()}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0a2540]">
                            {owner?.fullName ?? "Demo User"}
                          </p>
                          <p className="font-mono text-xs text-[#64748b]">
                            {owner?.email ?? tx.userId}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant="neutral">
                            {tx.transactionType.replace(/_/g, " ")}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#425466]">
                          {tx.description}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#0a2540]">
                          {tx.amount < 0 ? "-" : ""}
                          {formatMoney(Math.abs(tx.amount), "USD")}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant="success">{tx.status}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 4: Crypto Activations & 20-Asset Directory */}
      {activeTab === "crypto" && (
        <div className="space-y-6">
          <Card>
            <CardHeader className="border-b border-[#e3e8ee]">
              <CardTitle>
                Submitted Crypto Payment References (Manual Verification Queue)
              </CardTitle>
              <CardDescription>
                Review simulated cryptocurrency transaction references submitted by users and mark them Activated or Rejected.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-[#e3e8ee]">
              {snapshot.cryptoSubmissions.length === 0 ? (
                <div className="p-6 text-center text-sm text-[#64748b]">
                  No crypto activation submissions yet.
                </div>
              ) : (
                snapshot.cryptoSubmissions.map((sub) => {
                  const owner = snapshot.users.find((u) => u.id === sub.userId);
                  return (
                    <div
                      key={sub.id}
                      className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5"
                    >
                      <div className="flex items-start gap-3">
                        <CryptoTokenIcon
                          symbol={sub.tokenSymbol}
                          className="h-9 w-9 mt-0.5"
                        />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-[#0a2540]">
                              {owner?.fullName ?? sub.userId}
                            </span>
                            <NetworkBadge network={sub.network} />
                            {sub.walletProviderId && sub.walletProviderName && (
                              <span className="inline-flex items-center gap-1 rounded border border-[#e2e8f0] bg-[#f8fafd] px-2 py-0.5 text-[11px]">
                                <WalletBrandIcon
                                  walletId={sub.walletProviderId}
                                  className="h-3.5 w-3.5"
                                />
                                {sub.walletProviderName}
                              </span>
                            )}
                            <Badge
                              variant={
                                sub.status === "ACTIVATED"
                                  ? "success"
                                  : sub.status === "REJECTED"
                                  ? "danger"
                                  : "warning"
                              }
                            >
                              {sub.status.replace(/_/g, " ")}
                            </Badge>
                          </div>
                          <p className="font-mono text-xs text-[#0066ff] break-all">
                            {sub.cryptoUnits} (${sub.amountUsd.toFixed(2)} USD) · Ref:{" "}
                            {sub.txHash}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2 shrink-0">
                        <Button
                          type="button"
                          size="sm"
                          variant="accent"
                          onClick={() => handleCryptoDecision(sub.id, "ACTIVATED")}
                        >
                          <Check className="h-4 w-4" />
                          Approve &amp; Activate
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleCryptoDecision(sub.id, "REJECTED")}
                        >
                          <X className="h-4 w-4 text-rose-600" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-[#e3e8ee] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle>
                  Configured Sandbox Receiving Routes ({SANDBOX_CRYPTO_PAYMENT_ROUTES.length} Routes)
                </CardTitle>
                <CardDescription>
                  20 cryptocurrencies separated across native and token-standard networks (DEMO ONLY).
                </CardDescription>
              </div>
              <Badge variant="blue">
                {CRYPTO_ASSETS.length} Currencies · DEMO MODE
              </Badge>
            </CardHeader>
            <CardContent className="pt-5 space-y-5">
              <div className="divide-y divide-[#e3e8ee] rounded-xl border border-[#e3e8ee]">
                {SANDBOX_CRYPTO_PAYMENT_ROUTES.map((route) => (
                  <div
                    key={route.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-[#f8fafd]"
                  >
                    <div className="flex items-start gap-3.5">
                      <CryptoTokenIcon
                        symbol={route.tokenSymbol}
                        className="h-9 w-9 mt-0.5"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#0a2540]">
                            {route.tokenName}{" "}
                            <span className="font-mono text-[#0066ff]">
                              ({route.tokenSymbol})
                            </span>
                          </span>
                          <NetworkBadge network={route.network} />
                        </div>
                        <p className="font-mono text-xs text-[#0066ff] break-all">
                          {route.address}
                        </p>
                      </div>
                    </div>
                    <Badge variant="neutral">DEMO ROUTE</Badge>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {SUPPORTED_WALLETS.map((wallet) => (
                  <div
                    key={wallet.id}
                    className="flex items-center gap-2.5 rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-3"
                  >
                    <WalletBrandIcon walletId={wallet.id} className="h-7 w-7" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#0a2540]">
                        {wallet.name}
                      </p>
                      <p className="truncate text-[10px] text-[#64748b]">
                        {wallet.supportedNetworks.length} networks
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 5: Audit Logs & Integrations */}
      {activeTab === "audit" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader className="border-b border-[#e3e8ee]">
              <CardTitle>Demo Audit Trail (IndexedDB)</CardTitle>
              <CardDescription>
                Every registration, login, profile update, KYC action, and transfer emits an audit event.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-[#e3e8ee]">
              {snapshot.auditLogs.map((log) => (
                <div key={log.id} className="p-4 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#0a2540]">
                      {log.action}
                    </span>
                    <span className="text-[#697386]">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[#425466]">{log.description}</p>
                  <p className="font-mono text-[11px] text-[#697386]">
                    Actor: {log.actorEmail} ({log.actorRole})
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="lg:col-span-5 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Architecture Readiness Note</CardTitle>
                <CardDescription>
                  IndexedDB repository is abstracted behind IDemoRepository.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-[#425466] leading-relaxed">
                <NoticeBanner tone="info" title="Drop-In PostgreSQL Migration Path">
                  Prisma schema and PostgreSQL API routes are preserved cleanly in the repository so swapping from browser IndexedDB to production PostgreSQL requires zero UI rewrites.
                </NoticeBanner>
                <NoticeBanner tone="warning" title="Demo-Only Authentication">
                  Browser-side roles and IndexedDB sessions exist strictly for client presentation. Production security requires server-verified sessions.
                </NoticeBanner>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* User Profile Inspection Modal */}
      <Modal
        open={Boolean(inspectedRecord)}
        onOpenChange={(o) => !o && setInspectedUserId(null)}
      >
        <ModalContent
          title={inspectedRecord?.user.fullName ?? "User Profile"}
          description={`${inspectedRecord?.user.email ?? ""} · IndexedDB Profile Record`}
        >
          {inspectedRecord && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#e3e8ee] bg-[#f6f9fc] p-3.5">
                <div>
                  <p className="text-[#697386]">Role &amp; Account Standing</p>
                  <p className="font-semibold text-[#0a2540]">
                    {inspectedRecord.user.role} · {inspectedRecord.user.accountStatus}
                  </p>
                </div>
                <div>
                  <p className="text-[#697386]">Phone &amp; Country</p>
                  <p className="font-semibold text-[#0a2540] flex items-center gap-1.5">
                    <FlagIcon
                      countryCode={inspectedRecord.user.country}
                      className="h-3.5 w-4.5"
                    />
                    {inspectedRecord.user.phone}
                  </p>
                </div>
                <div>
                  <p className="text-[#697386]">Wallet Number</p>
                  <p className="font-mono font-semibold text-[#0066ff]">
                    {inspectedRecord.wallet?.walletNumber ?? "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-[#697386]">Demo USD Balance</p>
                  <p className="font-mono font-bold text-[#0a2540]">
                    {formatMoney(inspectedRecord.wallet?.demoBalance ?? 0, "USD")}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-[#697386]">Address &amp; DOB</p>
                  <p className="font-medium text-[#0a2540]">
                    {[
                      inspectedRecord.profile?.address,
                      inspectedRecord.profile?.city,
                      inspectedRecord.profile?.postalCode,
                      inspectedRecord.profile?.country
                        ? getCountryName(inspectedRecord.profile.country)
                        : null,
                    ]
                      .filter(Boolean)
                      .join(", ") || "No address entered yet."}
                    {inspectedRecord.profile?.dateOfBirth
                      ? ` · DOB: ${inspectedRecord.profile.dateOfBirth}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[#e3e8ee] p-3 space-y-1">
                <p className="font-semibold text-[#0a2540]">
                  KYC Verification: {inspectedRecord.kyc?.verificationStatus ?? "NOT_SUBMITTED"}
                </p>
                {inspectedRecord.kyc?.idFileName && (
                  <p className="font-mono text-[11px] text-[#697386]">
                    Documents: {inspectedRecord.kyc.idFileName} |{" "}
                    {inspectedRecord.kyc.proofOfAddressFileName}
                  </p>
                )}
                {inspectedRecord.kyc?.rejectionReason && (
                  <p className="text-rose-700 font-medium">
                    Rejection Reason: {inspectedRecord.kyc.rejectionReason}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="accent"
                  size="sm"
                  onClick={async () => {
                    await handleApproveKyc(inspectedRecord.user.id);
                    setInspectedUserId(null);
                  }}
                >
                  Approve KYC &amp; Activate
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setInspectedUserId(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </ModalContent>
      </Modal>

      {/* KYC Rejection Modal */}
      <Modal
        open={Boolean(rejectingUser)}
        onOpenChange={(o) => !o && setRejectingUser(null)}
      >
        <ModalContent
          title={`Reject KYC · ${rejectingUser?.fullName ?? ""}`}
          description="Provide a compliance rejection reason saved to IndexedDB."
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="kyc-reason">Rejection Reason</Label>
              <Input
                id="kyc-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRejectingUser(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={!rejectionReason.trim()}
                onClick={handleConfirmRejectKyc}
              >
                Confirm Rejection
              </Button>
            </div>
          </div>
        </ModalContent>
      </Modal>

      {/* Balance Adjustment Modal */}
      <Modal
        open={Boolean(adjustingUser)}
        onOpenChange={(o) => !o && setAdjustingUser(null)}
      >
        <ModalContent
          title={`Adjust Demo USD Balance · ${adjustingUser?.fullName ?? ""}`}
          description="Audited administrative adjustment persisted to IndexedDB."
        >
          {adjustingUser && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="adj-delta">Adjustment Amount (USD)</Label>
                <Input
                  id="adj-delta"
                  type="number"
                  step="0.01"
                  value={adjustDelta}
                  onChange={(e) => setAdjustDelta(e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adj-reason">Mandatory Audit Reason</Label>
                <Input
                  id="adj-reason"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAdjustingUser(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="accent"
                  onClick={async () => {
                    const res = await adminAdjustUsdBalance({
                      userId: adjustingUser.id,
                      deltaUsd: Number(adjustDelta) || 0,
                      reason: adjustReason,
                    });
                    setAdjustingUser(null);
                    if (!res.ok) {
                      setFeedback({
                        tone: "danger",
                        text: res.error ?? "Adjustment blocked.",
                      });
                    } else {
                      setFeedback({
                        tone: "success",
                        text: `Adjusted ${adjustingUser.fullName}'s demo balance cleanly.`,
                      });
                    }
                  }}
                >
                  Apply Audited Adjustment
                </Button>
              </div>
            </div>
          )}
        </ModalContent>
      </Modal>
    </PortalLayout>
  );
}
