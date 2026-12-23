"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, CheckCircle2, Copy, PlusCircle, Send } from "lucide-react";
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
import { NoticeBanner } from "@/components/ui/alert";
import { AnimatedMetricValue } from "@/components/motion/motion-primitives";
import { DoubleEntryGlyph } from "@/components/ui/custom-icons";
import { CurrencyFlagIcon, FlagIcon } from "@/components/ui/flag-icons";
import { useDemoPlatform } from "@/context/prototype-state";
import type { DemoTransactionRecord } from "@/lib/repositories/demo-repository";
import {
  convertUsdToDisplay,
  DISPLAY_CURRENCY_LIST,
  formatMoney,
} from "@/data/currencies";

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

export function WalletClient() {
  const {
    displayCurrency,
    currentUser,
    currentWallet,
    currentTransactions,
    snapshot,
    demoTopUpUsd,
  } = useDemoPlatform();

  const [amountInput, setAmountInput] = useState("1000");
  const [sourceLabel, setSourceLabel] = useState("DIFC Treasury Demo Faucet");
  const [copiedWallet, setCopiedWallet] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  if (!currentUser || !currentWallet) {
    return null;
  }

  async function handleTopUp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res = await demoTopUpUsd({
      amountUsd: Number(amountInput),
      sourceLabel,
    });
    setBusy(false);
    if (!res.ok) {
      setFeedback({ tone: "danger", text: res.error ?? "Demo deposit failed." });
    } else {
      setFeedback({
        tone: "success",
        text: `Simulated USD deposit credited! Reference: ${res.data?.reference}. New balance: $${res.data?.newBalance.toFixed(
          2
        )} USD.`,
      });
    }
  }

  function copyWalletNumber() {
    if (!currentWallet) return;
    navigator.clipboard?.writeText(currentWallet.walletNumber);
    setCopiedWallet(true);
    setTimeout(() => setCopiedWallet(false), 1500);
  }

  return (
    <PortalLayout
      title="My USD Wallet (Demo)"
      subtitle="Inspect your USD balance, display-only regional currency equivalents, and instant demo funding simulator."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Vault Balance + Instant Demo Funding */}
        <Card className="lg:col-span-5">
          <CardHeader className="border-b border-[#e2e8f0] bg-gradient-to-br from-[#07192e] to-[#0a2540] text-white rounded-t-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300">
                  <FlagIcon countryCode="US" className="h-3.5 w-4.5" />
                  Primary Demo USD Wallet
                </span>
                <p className="mt-1 font-mono text-3xl font-extrabold text-white">
                  <AnimatedMetricValue
                    value={currentWallet.demoBalance}
                    prefix="$"
                    suffix=" USD"
                  />
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#93c5fd] font-mono">
                  <CurrencyFlagIcon
                    currency={displayCurrency}
                    className="h-3.5 w-4.5"
                  />
                  ≈{" "}
                  {formatMoney(
                    convertUsdToDisplay(currentWallet.demoBalance, displayCurrency),
                    displayCurrency
                  )}{" "}
                  (display only)
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#60a5fa]">
                <DoubleEntryGlyph className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs">
              <span className="font-mono text-slate-200">
                {currentWallet.walletNumber}
              </span>
              <button
                type="button"
                onClick={copyWalletNumber}
                className="inline-flex items-center gap-1 font-semibold text-[#93c5fd] hover:text-white cursor-pointer"
              >
                {copiedWallet ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedWallet ? "Copied" : "Copy ID"}
              </button>
            </div>
          </CardHeader>

          <CardContent className="pt-5 space-y-4">
            {feedback && (
              <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>
            )}

            <form onSubmit={handleTopUp} className="space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0066ff]">
                Instant Demo USD Funding Faucet
              </p>

              <div className="space-y-1.5">
                <Label htmlFor="wlt-source">Simulated Funding Source</Label>
                <Select
                  id="wlt-source"
                  value={sourceLabel}
                  onChange={(e) => setSourceLabel(e.target.value)}
                >
                  <option value="DIFC Treasury Demo Faucet">
                    DIFC Treasury Demo Faucet
                  </option>
                  <option value="UAE Bank Wire Simulation">
                    UAE Bank Wire Simulation
                  </option>
                  <option value="Advisory Settlement Demo">
                    Advisory Settlement Demo
                  </option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="wlt-amt">
                  Amount (USD, max ${snapshot.platformSettings.demoTopUpLimitUsd.toLocaleString()})
                </Label>
                <Input
                  id="wlt-amt"
                  type="number"
                  min="10"
                  max={snapshot.platformSettings.demoTopUpLimitUsd}
                  step="10"
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="font-mono"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[250, 500, 1000, 2500].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAmountInput(String(val))}
                      className="rounded-lg border border-[#e2e8f0] bg-[#f8fafd] px-2.5 py-1 font-mono text-xs font-semibold text-[#0a2540] hover:border-[#0066ff] cursor-pointer"
                    >
                      +${val}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button type="submit" variant="accent" disabled={busy}>
                  <PlusCircle className="h-4 w-4" />
                  {busy ? "Crediting..." : "Add Demo USD"}
                </Button>
                <Button asChild variant="outline">
                  <Link href="/send">
                    <Send className="h-4 w-4" />
                    Send Money
                  </Link>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Right: Multi-Currency Display Board + Recent Ledger */}
        <div className="lg:col-span-7 space-y-6">
          <Card>
            <CardHeader className="border-b border-[#e3e8ee]">
              <CardTitle>Display-Only Regional Currency Equivalents</CardTitle>
              <CardDescription>
                Live reference conversions from your USD balance (all accounting stays in USD).
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {DISPLAY_CURRENCY_LIST.filter((c) => !c.isPrimaryAccounting).map(
                (c) => (
                  <div
                    key={c.code}
                    className="rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-3.5 space-y-1"
                  >
                    <p className="flex items-center gap-2 text-xs font-bold text-[#0a2540]">
                      <CurrencyFlagIcon currency={c.code} className="h-3.5 w-5" />
                      {c.code}
                    </p>
                    <p className="font-mono text-base font-bold text-[#0066ff]">
                      {formatMoney(
                        convertUsdToDisplay(currentWallet.demoBalance, c.code),
                        c.code
                      )}
                    </p>
                    <p className="text-[10px] text-[#64748b] truncate">
                      1 USD = {c.rateFromUsd} {c.code}
                    </p>
                  </div>
                )
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-[#e3e8ee]">
              <div>
                <CardTitle>Recent Wallet Ledger</CardTitle>
                <CardDescription>Latest postings for {currentUser.email}</CardDescription>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link href="/transactions">
                  Full History
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#e3e8ee] bg-[#f6f9fc] text-[11px] font-semibold uppercase tracking-wider text-[#697386]">
                    <tr>
                      <th className="px-4 py-3">Reference</th>
                      <th className="px-4 py-3">Details</th>
                      <th className="px-4 py-3 text-right">Amount</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e3e8ee]">
                    {currentTransactions.slice(0, 6).map((t) => {
                      const credit = isCreditType(t.transactionType, t.amount);
                      return (
                        <tr key={t.id} className="hover:bg-[#f6f9fc]">
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0a2540]">
                            {t.reference}
                          </td>
                          <td className="px-4 py-3 text-xs text-[#425466]">
                            {t.description}
                          </td>
                          <td
                            className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                              credit ? "text-emerald-700" : "text-[#0a2540]"
                            }`}
                          >
                            {credit ? "+" : "-"}
                            {formatMoney(Math.abs(t.amount), "USD")}
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant="success">
                              <CheckCircle2 className="h-3 w-3" />
                              {t.status}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PortalLayout>
  );
}
