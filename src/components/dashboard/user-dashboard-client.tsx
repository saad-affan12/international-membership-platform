"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
  Clock,
  MailCheck,
  Save,
  ShieldAlert,
  ShieldCheck,
  UserCog,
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
import { Input, Label } from "@/components/ui/input";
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
import { CountrySelect } from "@/components/ui/country-select";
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

function ProfileEditorForm({
  initialFullName,
  email,
  initialPhone,
  initialCountry,
  initialDob,
  initialAddress,
  initialCity,
  initialPostalCode,
  onSave,
}: {
  initialFullName: string;
  email: string;
  initialPhone: string;
  initialCountry: string;
  initialDob: string;
  initialAddress: string;
  initialCity: string;
  initialPostalCode: string;
  onSave: (input: {
    fullName: string;
    phone: string;
    country: string;
    dateOfBirth: string | null;
    address: string;
    city: string;
    postalCode: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}) {
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [country, setCountry] = useState(initialCountry);
  const [dateOfBirth, setDateOfBirth] = useState(initialDob);
  const [address, setAddress] = useState(initialAddress);
  const [city, setCity] = useState(initialCity);
  const [postalCode, setPostalCode] = useState(initialPostalCode);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const res = await onSave({
      fullName,
      phone,
      country,
      dateOfBirth: dateOfBirth || null,
      address,
      city,
      postalCode,
    });
    setSaving(false);
    if (!res.ok) {
      setNotice({ tone: "danger", text: res.error ?? "Unable to save profile." });
    } else {
      setNotice({
        tone: "success",
        text: "Profile changes saved to IndexedDB! Reload browser anytime to verify persistence.",
      });
    }
  }

  return (
    <div className="space-y-4">
      {notice && <NoticeBanner tone={notice.tone}>{notice.text}</NoticeBanner>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="prof-name">Full Legal Name</Label>
            <Input
              id="prof-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-email">Login Email</Label>
            <Input
              id="prof-email"
              value={email}
              disabled
              className="bg-[#f8fafd] font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-phone">International Phone</Label>
            <Input
              id="prof-phone"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-country">Country / Jurisdiction</Label>
            <CountrySelect id="prof-country" value={country} onChange={setCountry} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-dob">Date of Birth</Label>
            <Input
              id="prof-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-city">City</Label>
            <Input
              id="prof-city"
              placeholder="Dubai"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="prof-addr">Street / Suite Address</Label>
            <Input
              id="prof-addr"
              placeholder="Gate Village, DIFC"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-postal">Postal / ZIP Code</Label>
            <Input
              id="prof-postal"
              placeholder="506888"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="accent" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Profile Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export function UserDashboardClient() {
  const searchParams = useSearchParams();
  const errorCode = searchParams.get("error");

  const {
    displayCurrency,
    setDisplayCurrency,
    currentUser,
    currentProfile,
    currentWallet,
    currentKyc,
    currentTransactions,
    currentCryptoSubmissions,
    currentNotifications,
    resendVerification,
    updateProfile,
    markNotificationsRead,
  } = useDemoPlatform();

  const [devVerifyLink, setDevVerifyLink] = useState<string | null>(null);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [sendingVerify, setSendingVerify] = useState(false);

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

  return (
    <PortalLayout
      title={`Welcome back, ${currentUser.fullName}`}
      subtitle="Zero-config IndexedDB demo dashboard — simulated USD balance, display equivalents, KYC status, profile editor, and transaction history."
    >
      {errorCode === "admin_required" && (
        <NoticeBanner
          tone="danger"
          title="Administrator Role Required (Demo RBAC)"
          icon={<ShieldAlert className="h-5 w-5 text-rose-700" />}
        >
          Access to <code className="font-mono">/admin</code> was blocked because your current demo account role is{" "}
          <strong>USER</strong>. Logout and sign in with <code className="font-mono">admin@demo.com</code> to demonstrate admin controls.
        </NoticeBanner>
      )}

      {!currentUser.emailVerified && (
        <NoticeBanner
          tone="warning"
          title="Simulated Email Verification Pending"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              Your demo account (<strong className="font-semibold">{currentUser.email}</strong>) has not triggered simulated email verification yet.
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
                  <Link href="/wallet">
                    Transfer USD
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

        {/* Verification & Account Details */}
        <MotionFadeIn delay={0.08} className="lg:col-span-5">
          <Card className="h-full flex flex-col justify-between">
            <CardHeader className="border-b border-[#e2e8f0]">
              <CardTitle>Account Standing &amp; Compliance</CardTitle>
              <CardDescription>
                Live IndexedDB state for {currentUser.email}
              </CardDescription>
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
                      Latest Crypto Activation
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

              <Button asChild variant="outline" className="w-full mt-2">
                <Link href="/kyc">
                  Submit KYC &amp; Browse 20 Crypto Options
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </MotionFadeIn>
      </div>

      {/* Chart & Notifications */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>USD Wallet Activity Trend (Demo)</CardTitle>
              <CardDescription>
                Simulated progression anchored to your live IndexedDB demo balance.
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
                Account Notifications
              </CardTitle>
              <CardDescription>
                Real-time demo updates triggered by registrations, transfers &amp; admin decisions.
              </CardDescription>
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => void markNotificationsRead()}
            >
              <CheckCheck className="h-4 w-4" />
              Mark read
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {currentNotifications.length === 0 ? (
              <p className="text-xs text-[#64748b]">No notifications yet.</p>
            ) : (
              currentNotifications.slice(0, 4).map((n) => (
                <div
                  key={n.id}
                  className={`rounded-xl border p-3.5 text-xs space-y-1 transition-colors ${
                    n.isRead
                      ? "border-[#e2e8f0] bg-white"
                      : "border-[#bfdbfe] bg-[#eff6ff]/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0a2540]">{n.title}</span>
                    <Badge variant="neutral" className="text-[10px] uppercase">
                      {n.channel.replace(/_/g, " ")}
                    </Badge>
                  </div>
                  <p className="text-[#425466] leading-relaxed">{n.body}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Personal Information & Profile Management (IndexedDB Persisted) */}
      <Card>
        <CardHeader className="border-b border-[#e2e8f0]">
          <CardTitle className="flex items-center gap-2">
            <UserCog className="h-5 w-5 text-[#0066ff]" />
            Personal Information &amp; Profile Settings
          </CardTitle>
          <CardDescription>
            Changes persist locally in browser IndexedDB across reloads and appear immediately in the Admin Profile Inspector.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <ProfileEditorForm
            key={`${currentUser.id}-${currentProfile?.updatedAt ?? currentUser.updatedAt}`}
            initialFullName={currentUser.fullName}
            email={currentUser.email}
            initialPhone={currentUser.phone}
            initialCountry={currentProfile?.country || currentUser.country || "AE"}
            initialDob={currentProfile?.dateOfBirth ? currentProfile.dateOfBirth.slice(0, 10) : ""}
            initialAddress={currentProfile?.address ?? ""}
            initialCity={currentProfile?.city ?? ""}
            initialPostalCode={currentProfile?.postalCode ?? ""}
            onSave={updateProfile}
          />
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b border-[#e2e8f0]">
          <div>
            <CardTitle>Recent Demo Transactions (Double-Entry Ledger)</CardTitle>
            <CardDescription>
              Simulated USD entries belonging to your account with live {displayCurrency} display equivalents.
            </CardDescription>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link href="/wallet">Open Full Wallet</Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            {currentTransactions.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#64748b]">
                No demo transactions recorded yet. Visit Wallet to send a simulated transfer.
              </div>
            ) : (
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
                  {currentTransactions.slice(0, 10).map((t) => {
                    const credit = isCreditType(t.transactionType, t.amount);
                    return (
                      <tr key={t.id} className="hover:bg-[#f8fafd]">
                        <td className="px-5 py-3.5">
                          <p className="font-mono text-xs font-semibold text-[#0a2540]">
                            {t.reference}
                          </p>
                          <p className="text-[11px] text-[#64748b]">
                            {new Date(t.createdAt).toLocaleDateString()}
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
            )}
          </div>
        </CardContent>
      </Card>

      <NoticeBanner tone="neutral">
        Zero-Config Demo Mode: All balances, profile details, KYC statuses, and transactions shown here are stored locally in browser IndexedDB for interactive demonstration only.
      </NoticeBanner>
    </PortalLayout>
  );
}
