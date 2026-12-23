"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
  Clock,
  Coins,
  FileCheck2,
  MailCheck,
  PlusCircle,
  Send,
  ShieldCheck,
  UserCircle2,
} from "lucide-react";
import { motion } from "framer-motion";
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
import { Input, Label } from "@/components/ui/input";
import { Modal, ModalContent } from "@/components/ui/modal";
import { NoticeBanner } from "@/components/ui/alert";
import { WalletBalanceChart } from "@/components/charts/wallet-charts";
import {
  AnimatedMetricValue,
  MotionFadeIn,
} from "@/components/motion/motion-primitives";
import {
  CurrencyPrismGlyph,
  DoubleEntryGlyph,
  VaultShieldGlyph,
} from "@/components/ui/custom-icons";
import { CurrencyFlagIcon, FlagIcon } from "@/components/ui/flag-icons";
import { CryptoTokenIcon } from "@/components/ui/crypto-icons";
import { useDemoPlatform } from "@/context/prototype-state";
import type { DemoTransactionRecord } from "@/lib/repositories/demo-repository";
import {
  convertUsdToDisplay,
  DEMO_EXCHANGE_RATE_SOURCE,
  DEMO_EXCHANGE_RATE_UPDATED_AT,
  DISPLAY_CURRENCY_LIST,
  formatMoney,
  INTERNATIONAL_COUNTRIES,
  type DisplayCurrency,
} from "@/data/currencies";

function getCountryLabel(code: string): string {
  return (
    INTERNATIONAL_COUNTRIES.find(
      (c) => c.code.toUpperCase() === code.toUpperCase()
    )?.name ?? code.toUpperCase()
  );
}

function isCreditType(
  txType: DemoTransactionRecord["transactionType"],
  amount: number
): boolean {
  if (txType === "ADMIN_ADJUSTMENT") return amount >= 0;
  return (
    txType === "DEMO_TOPUP" ||
    txType === "CREDIT" ||
    txType === "TRANSFER_IN"
  );
}

export function UserDashboardClient() {
  const {
    displayCurrency,
    setDisplayCurrency,
    i18n,
    formatTimestamp,
    currentUser,
    currentWallet,
    currentKyc,
    currentTransactions,
    currentCryptoSubmissions,
    currentNotifications,
    snapshot,
    resendVerification,
    markNotificationRead,
    markNotificationsRead,
    demoTopUpUsd,
  } = useDemoPlatform();

  const [devVerifyLink, setDevVerifyLink] = useState<string | null>(null);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [sendingVerify, setSendingVerify] = useState(false);

  // Interactive Demo Top-Up Modal
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState("1000");
  const [topUpNotice, setTopUpNotice] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  if (!currentUser || !currentWallet) {
    return null;
  }

  const equivalentAmount = convertUsdToDisplay(
    currentWallet.demoBalance,
    displayCurrency
  );
  const kycStatus = currentKyc?.verificationStatus ?? "NOT_SUBMITTED";
  const countryName = getCountryLabel(currentUser.country);
  const latestCrypto = currentCryptoSubmissions[0];

  const onboardingSteps = [
    {
      id: "registered",
      label: "Account Registered",
      done: true,
      href: "/profile",
      cta: "Profile",
    },
    {
      id: "email",
      label: "Email Verified",
      done: Boolean(currentUser.emailVerified),
      href: "/dashboard",
      cta: currentUser.emailVerified ? "Verified" : "Verify Above",
    },
    {
      id: "funded",
      label: "Demo USD Wallet Funded",
      done: currentTransactions.length > 0 && currentWallet.demoBalance > 0,
      href: "/wallet",
      cta: "Wallet",
    },
    {
      id: "kyc",
      label: "KYC Verification Submitted",
      done: kycStatus === "PENDING_REVIEW" || kycStatus === "APPROVED",
      href: "/kyc",
      cta: kycStatus === "APPROVED" ? "Approved" : "Open KYC",
    },
    {
      id: "crypto",
      label: "Crypto Activation Submitted",
      done: currentCryptoSubmissions.length > 0 || currentUser.accountStatus === "ACTIVE",
      href: "/crypto",
      cta: "Crypto",
    },
  ];
  const completedCount = onboardingSteps.filter((s) => s.done).length;
  const completionPct = Math.round((completedCount / onboardingSteps.length) * 100);

  async function handleResendVerification() {
    if (!currentUser) return;
    setSendingVerify(true);
    setVerifyMsg(null);
    const res = await resendVerification(currentUser.email);
    setSendingVerify(false);
    if (res.ok && res.data) {
      setVerifyMsg(res.data.message);
      if (res.data.verificationPath) {
        setDevVerifyLink(res.data.verificationPath);
      }
    }
  }

  async function handleDemoTopUp(e: React.FormEvent) {
    e.preventDefault();
    const res = await demoTopUpUsd({
      amountUsd: Number(topUpAmount),
      sourceLabel: "Dashboard Demo Treasury Faucet",
    });
    setTopUpOpen(false);
    if (!res.ok) {
      setTopUpNotice({
        tone: "danger",
        text: res.error ?? "Unable to simulate deposit.",
      });
    } else {
      setTopUpNotice({
        tone: "success",
        text: `Demo funding settled! Reference ${res.data?.reference} added to your IndexedDB wallet.`,
      });
    }
  }

  return (
    <PortalLayout
      title={`Welcome back, ${currentUser.fullName}`}
      subtitle="Your personal USD treasury overview, interactive demo funding, compliance status, and recent transactions."
    >
      {topUpNotice && (
        <NoticeBanner tone={topUpNotice.tone}>{topUpNotice.text}</NoticeBanner>
      )}

      {!currentUser.emailVerified && (
        <NoticeBanner tone="warning" title="Email Verification Recommended">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              Complete simulated email verification for{" "}
              <strong className="font-semibold">{currentUser.email}</strong>.
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={sendingVerify}
              onClick={handleResendVerification}
            >
              <MailCheck className="h-3.5 w-3.5" />
              {sendingVerify ? "Generating..." : "Verify Email Now"}
            </Button>
          </div>
          {verifyMsg && <p className="mt-2 text-xs font-medium">{verifyMsg}</p>}
          {devVerifyLink && (
            <p className="mt-1 text-xs">
              Click link:{" "}
              <Link
                href={devVerifyLink}
                className="font-mono font-bold underline text-[#0066ff]"
              >
                {devVerifyLink}
              </Link>
            </p>
          )}
        </NoticeBanner>
      )}

      <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#0a2540]">
              {i18n.checklistTitle}
            </h2>
            <p className="text-xs text-[#64748b]">{i18n.checklistSubtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-[#0066ff]">
              {completedCount}/{onboardingSteps.length} Complete
            </span>
            <Badge variant={completionPct === 100 ? "success" : "blue"}>
              {completionPct}%
            </Badge>
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-[#eff6ff]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${completionPct}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-[#0066ff] to-emerald-500"
          />
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {onboardingSteps.map((step) => (
            <Link
              key={step.id}
              href={step.href}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                step.done
                  ? "border-emerald-200 bg-emerald-50/60 text-emerald-900"
                  : "border-[#e2e8f0] bg-[#f8fafd] text-[#0a2540] hover:border-[#0066ff]"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0 font-semibold">
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    step.done ? "text-emerald-600" : "text-slate-300"
                  }`}
                />
                <span className="truncate">{step.label}</span>
              </span>
              <span className="shrink-0 font-mono text-[10px] font-bold text-[#0066ff]">
                {step.done ? "Done" : step.cta}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Interactive Customer Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => setTopUpOpen(true)}
          className="h-auto py-3 px-4 justify-start gap-3 bg-white hover:border-[#0066ff]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eff6ff] text-[#0066ff]">
            <PlusCircle className="h-4.5 w-4.5" />
          </span>
          <span className="text-left">
            <span className="block text-xs font-bold text-[#0a2540]">
              Add Demo Funds
            </span>
            <span className="block text-[11px] text-[#64748b]">
              Instant USD faucet
            </span>
          </span>
        </Button>

        <Button
          asChild
          variant="outline"
          className="h-auto py-3 px-4 justify-start gap-3 bg-white hover:border-[#0066ff]"
        >
          <Link href="/send">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eff6ff] text-[#0066ff]">
              <Send className="h-4.5 w-4.5" />
            </span>
            <span className="text-left">
              <span className="block text-xs font-bold text-[#0a2540]">
                Send Money
              </span>
              <span className="block text-[11px] text-[#64748b]">
                Internal USD transfer
              </span>
            </span>
          </Link>
        </Button>

        <Button
          asChild
          variant="outline"
          className="h-auto py-3 px-4 justify-start gap-3 bg-white hover:border-[#0066ff]"
        >
          <Link href="/crypto">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eff6ff] text-[#0066ff]">
              <Coins className="h-4.5 w-4.5" />
            </span>
            <span className="text-left">
              <span className="block text-xs font-bold text-[#0a2540]">
                Cryptocurrency
              </span>
              <span className="block text-[11px] text-[#64748b]">
                20 assets &amp; QR checkout
              </span>
            </span>
          </Link>
        </Button>

        <Button
          asChild
          variant="outline"
          className="h-auto py-3 px-4 justify-start gap-3 bg-white hover:border-[#0066ff]"
        >
          <Link href="/kyc">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eff6ff] text-[#0066ff]">
              <FileCheck2 className="h-4.5 w-4.5" />
            </span>
            <span className="text-left">
              <span className="block text-xs font-bold text-[#0a2540]">
                Verify Account
              </span>
              <span className="block text-[11px] text-[#64748b]">
                KYC: {kycStatus.replace(/_/g, " ")}
              </span>
            </span>
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Midnight Navy Treasury Card */}
        <MotionFadeIn className="lg:col-span-7">
          <div className="rounded-2xl border border-[#e2e8f0] bg-white p-6 luxury-shadow space-y-5">
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#07192e] via-[#0a2540] to-[#0f3459] p-6 text-white">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#0066ff]/25 blur-2xl"
              />
              <div className="relative flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#60a5fa] border border-white/10">
                    <VaultShieldGlyph className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                      <FlagIcon countryCode="US" className="h-3.5 w-4.5" />
                      Demo Accounting Balance (USD)
                    </span>
                    <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-[#93c5fd]">
                      <FlagIcon countryCode={currentUser.country} className="h-3 w-4" />
                      {currentWallet.walletNumber} · {countryName}
                    </p>
                  </div>
                </div>
                <Button asChild variant="accent" size="sm">
                  <Link href="/send">
                    Send Money
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>

              <div className="relative mt-6">
                <p className="font-mono text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                  <AnimatedMetricValue
                    value={currentWallet.demoBalance}
                    prefix="$"
                    suffix=" USD"
                  />
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CurrencyPrismGlyph className="h-4.5 w-4.5 text-[#0066ff]" />
                  <div>
                    <p className="text-xs font-bold text-[#0a2540]">
                      Currency Display Selector (Display-Only Equivalent)
                    </p>
                    <p className="text-[11px] text-[#64748b]">
                      Simulated USD conversion for reference — not separate spendable wallets.
                    </p>
                  </div>
                </div>
                <select
                  aria-label="Currency selector"
                  value={displayCurrency}
                  onChange={(e) =>
                    setDisplayCurrency(e.target.value as DisplayCurrency)
                  }
                  className="rounded-lg border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs font-bold text-[#0a2540] cursor-pointer"
                >
                  {DISPLAY_CURRENCY_LIST.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[#e2e8f0] pt-3">
                <p className="flex items-center gap-2 font-mono text-2xl font-bold text-[#0066ff]">
                  <CurrencyFlagIcon
                    currency={displayCurrency}
                    className="h-4.5 w-6"
                  />
                  <span>
                    ≈{" "}
                    <AnimatedMetricValue
                      value={equivalentAmount}
                      suffix={` ${displayCurrency}`}
                    />
                  </span>
                </p>
                <p className="text-[11px] text-[#64748b]">
                  {DEMO_EXCHANGE_RATE_SOURCE} ·{" "}
                  {new Date(DEMO_EXCHANGE_RATE_UPDATED_AT).toUTCString()}
                </p>
              </div>
            </div>
          </div>
        </MotionFadeIn>

        {/* Account Standing & Identity Summary */}
        <MotionFadeIn delay={0.08} className="lg:col-span-5">
          <Card className="h-full flex flex-col justify-between">
            <CardHeader className="border-b border-[#e2e8f0]">
              <CardTitle>Account Standing &amp; Identity</CardTitle>
              <CardDescription>{currentUser.email}</CardDescription>
            </CardHeader>
            <CardContent className="pt-5 space-y-3 text-sm flex-1 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-[#f8fafd] px-4 py-2.5">
                  <span className="font-semibold text-[#425466]">Account Status</span>
                  <Badge
                    variant={
                      currentUser.accountStatus === "ACTIVE"
                        ? "success"
                        : currentUser.accountStatus === "SUSPENDED"
                        ? "danger"
                        : "warning"
                    }
                  >
                    {currentUser.accountStatus.replace(/_/g, " ")}
                  </Badge>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-[#f8fafd] px-4 py-2.5">
                  <span className="font-semibold text-[#425466]">Email Verification</span>
                  <Badge variant={currentUser.emailVerified ? "success" : "warning"}>
                    {currentUser.emailVerified ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {currentUser.emailVerified ? "VERIFIED" : "PENDING"}
                  </Badge>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-[#f8fafd] px-4 py-2.5">
                  <span className="font-semibold text-[#425466]">KYC Verification</span>
                  <Badge
                    variant={
                      kycStatus === "APPROVED"
                        ? "success"
                        : kycStatus === "REJECTED"
                        ? "danger"
                        : kycStatus === "PENDING_REVIEW"
                        ? "warning"
                        : "neutral"
                    }
                  >
                    <ShieldCheck className="h-3 w-3" />
                    {kycStatus.replace(/_/g, " ")}
                  </Badge>
                </div>

                {latestCrypto && (
                  <div className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-[#f8fafd] px-4 py-2.5">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#425466]">
                      <CryptoTokenIcon symbol={latestCrypto.tokenSymbol} className="h-4 w-4" />
                      Crypto Activation
                    </span>
                    <Badge
                      variant={
                        latestCrypto.status === "ACTIVATED"
                          ? "success"
                          : latestCrypto.status === "REJECTED"
                          ? "danger"
                          : "warning"
                      }
                    >
                      {latestCrypto.status.replace(/_/g, " ")}
                    </Badge>
                  </div>
                )}

                <div className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-[#f8fafd] px-4 py-2.5">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#425466]">
                    <CalendarDays className="h-3.5 w-3.5 text-[#64748b]" />
                    Member Since
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#0a2540]">
                    {new Date(currentUser.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>

                {kycStatus === "REJECTED" && currentKyc?.rejectionReason && (
                  <NoticeBanner tone="danger" title="Compliance Rejection Reason">
                    {currentKyc.rejectionReason}
                  </NoticeBanner>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button asChild variant="outline" size="sm">
                  <Link href="/profile">
                    <UserCircle2 className="h-3.5 w-3.5" />
                    My Profile
                  </Link>
                </Button>
                <Button asChild variant="accent" size="sm">
                  <Link href="/kyc">
                    KYC Verification
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </MotionFadeIn>
      </div>

      {/* Chart & Interactive Notifications */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>USD Wallet Activity Trend (Demo)</CardTitle>
              <CardDescription>
                Live simulated trajectory anchored to your current balance.
              </CardDescription>
            </div>
            <DoubleEntryGlyph className="h-5 w-5 text-[#0066ff]" />
          </CardHeader>
          <CardContent>
            <WalletBalanceChart currentUsd={currentWallet.demoBalance} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-[#0066ff]" />
                Recent Notifications
              </CardTitle>
              <CardDescription>
                Click any alert to mark read or view all.
              </CardDescription>
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => void markNotificationsRead()}
            >
              <CheckCheck className="h-4 w-4" />
              All read
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentNotifications.slice(0, 3).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => void markNotificationRead(n.id)}
                className={`w-full text-left rounded-xl border p-3.5 text-xs space-y-1 transition-colors cursor-pointer ${
                  n.isRead
                    ? "border-[#e2e8f0] bg-white"
                    : "border-[#bfdbfe] bg-[#eff6ff]/70"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#0a2540]">{n.title}</span>
                  <Badge variant={n.isRead ? "neutral" : "blue"} className="text-[10px]">
                    {n.isRead ? "Read" : "New"}
                  </Badge>
                </div>
                <p className="text-[#425466] leading-relaxed">{n.body}</p>
              </button>
            ))}
            <Button asChild variant="outline" size="sm" className="w-full">
              <Link href="/notifications">View All Notifications</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b border-[#e2e8f0]">
          <div>
            <CardTitle>Recent Transactions (Demo Ledger)</CardTitle>
            <CardDescription>
              Settled in USD with live {displayCurrency} display equivalents.
            </CardDescription>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/transactions">Full Transaction History</Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e2e8f0] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                <tr>
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3 text-right">Amount (USD)</th>
                  <th className="px-5 py-3 text-right">Display ({displayCurrency})</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0]">
                {currentTransactions.slice(0, 6).map((t) => {
                  const credit = isCreditType(t.transactionType, t.amount);
                  return (
                    <tr key={t.id} className="hover:bg-[#f8fafd]">
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-xs font-semibold text-[#0a2540]">
                          {t.reference}
                        </p>
                        <p className="text-[11px] text-[#64748b]">
                          {formatTimestamp(t.createdAt)}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="neutral">
                          {t.transactionType.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#425466]">
                        {t.description}
                      </td>
                      <td
                        className={`px-5 py-3.5 text-right font-mono font-semibold tabular-nums ${
                          credit ? "text-emerald-700" : "text-[#0a2540]"
                        }`}
                      >
                        {credit ? "+" : "-"}
                        {formatMoney(Math.abs(t.amount), "USD")}
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-xs text-[#64748b] tabular-nums">
                        ≈{" "}
                        {formatMoney(
                          convertUsdToDisplay(Math.abs(t.amount), displayCurrency),
                          displayCurrency
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="success">{t.status}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Instant Demo Top-Up Modal */}
      <Modal open={topUpOpen} onOpenChange={setTopUpOpen}>
        <ModalContent
          title="Add Simulated Demo Funds (USD)"
          description={`Simulate an instant USD deposit up to $${snapshot.platformSettings.demoTopUpLimitUsd.toLocaleString()} USD into your demo wallet.`}
        >
          <form onSubmit={handleDemoTopUp} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="dash-topup">Amount (USD)</Label>
              <Input
                id="dash-topup"
                type="number"
                min="10"
                max={snapshot.platformSettings.demoTopUpLimitUsd}
                step="10"
                required
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                className="font-mono"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[250, 500, 1000, 2500].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTopUpAmount(String(val))}
                    className="rounded-lg border border-[#e2e8f0] bg-[#f8fafd] px-2.5 py-1 font-mono text-xs font-semibold text-[#0a2540] hover:border-[#0066ff] cursor-pointer"
                  >
                    +${val}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setTopUpOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="accent">
                Credit Demo USD
              </Button>
            </div>
          </form>
        </ModalContent>
      </Modal>
    </PortalLayout>
  );
}
