"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CheckCircle2, Send } from "lucide-react";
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
import { AnimatedMetricValue } from "@/components/motion/motion-primitives";
import { DoubleEntryGlyph } from "@/components/ui/custom-icons";
import { CurrencyFlagIcon, FlagIcon } from "@/components/ui/flag-icons";
import { useDemoPlatform } from "@/context/prototype-state";
import type { DemoTransactionRecord } from "@/lib/repositories/demo-repository";
import {
  convertUsdToDisplay,
  formatMoney,
  INTERNATIONAL_COUNTRIES,
} from "@/data/currencies";

function getCountryName(code: string): string {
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

export function WalletClient() {
  const {
    displayCurrency,
    snapshot,
    currentUser,
    currentWallet,
    currentTransactions,
    executeWalletTransfer,
  } = useDemoPlatform();

  const recipientDirectory = useMemo(() => {
    if (!currentUser) return [];
    return snapshot.wallets
      .filter((w) => w.userId !== currentUser.id)
      .map((w) => {
        const u = snapshot.users.find((usr) => usr.id === w.userId);
        if (!u || u.accountStatus === "SUSPENDED") return null;
        return {
          id: u.id,
          fullName: u.fullName,
          country: u.country,
          walletNumber: w.walletNumber,
        };
      })
      .filter(
        (
          item
        ): item is {
          id: string;
          fullName: string;
          country: string;
          walletNumber: string;
        } => item !== null
      );
  }, [snapshot.wallets, snapshot.users, currentUser]);

  const [recipientWalletId, setRecipientWalletId] = useState(
    () => recipientDirectory[0]?.walletNumber ?? "WLT-USD-741022"
  );
  const [amountInput, setAmountInput] = useState("250");
  const [note, setNote] = useState("Invoice settlement");
  const [idempotencyKey, setIdempotencyKey] = useState(
    () => `idem-${Date.now().toString().slice(-6)}`
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  if (!currentUser || !currentWallet) {
    return null;
  }

  const matchedRecipient = recipientDirectory.find(
    (u) => u.walletNumber === recipientWalletId.trim().toUpperCase()
  );
  const parsedAmount = Number(amountInput);

  function openConfirmation(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFeedback({ tone: "danger", text: "Enter a positive USD amount." });
      return;
    }
    if (currentWallet && parsedAmount > currentWallet.demoBalance) {
      setFeedback({
        tone: "danger",
        text: "Insufficient USD demo balance. Negative balances are prevented.",
      });
      return;
    }
    if (currentWallet && recipientWalletId.trim().toUpperCase() === currentWallet.walletNumber) {
      setFeedback({
        tone: "danger",
        text: "Cannot transfer to your own wallet.",
      });
      return;
    }
    if (!matchedRecipient) {
      setFeedback({
        tone: "danger",
        text: "Select or enter an active recipient Wallet ID from the directory.",
      });
      return;
    }
    setConfirmOpen(true);
  }

  async function confirmTransfer() {
    setBusy(true);
    const res = await executeWalletTransfer({
      recipientWalletNumber: recipientWalletId,
      amountUsd: parsedAmount,
      note,
      idempotencyKey,
    });
    setBusy(false);
    setConfirmOpen(false);

    if (!res.ok) {
      setFeedback({ tone: "danger", text: res.error ?? "Transfer failed." });
    } else {
      setFeedback({
        tone: "success",
        text: `Simulated double-entry transfer settled and persisted to IndexedDB! Reference: ${res.data?.reference}.`,
      });
      setIdempotencyKey(`idem-${Date.now().toString().slice(-6)}`);
    }
  }

  return (
    <PortalLayout
      title="USD Wallet & Internal Transfers (Demo)"
      subtitle="Simulated USD accounting balance persisted in IndexedDB with double-entry ledger transfers."
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Transfer Form */}
        <Card className="lg:col-span-5">
          <CardHeader className="border-b border-[#e2e8f0] bg-gradient-to-br from-[#07192e] to-[#0a2540] text-white rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300">
                  <FlagIcon countryCode="US" className="h-3.5 w-4.5" />
                  Demo USD Balance ({currentWallet.walletNumber})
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
          </CardHeader>

          <CardContent className="pt-5 space-y-4">
            {feedback && (
              <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>
            )}

            <form onSubmit={openConfirmation} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="rec-wallet">Recipient Wallet ID</Label>
                <Input
                  id="rec-wallet"
                  required
                  value={recipientWalletId}
                  onChange={(e) => setRecipientWalletId(e.target.value)}
                  className="font-mono"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {recipientDirectory.slice(0, 4).map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setRecipientWalletId(u.walletNumber)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#e3e8ee] bg-[#f6f9fc] px-2 py-1 text-[11px] font-medium text-[#425466] hover:border-[#0066ff] hover:text-[#0066ff] cursor-pointer"
                    >
                      <FlagIcon countryCode={u.country} className="h-3 w-4" />
                      {u.fullName.split(" ")[0]} ({u.walletNumber})
                    </button>
                  ))}
                </div>
              </div>

              {matchedRecipient && (
                <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-3.5 py-2.5 text-xs">
                  <p className="flex items-center gap-2 font-semibold text-[#0a2540]">
                    <FlagIcon
                      countryCode={matchedRecipient.country}
                      className="h-3.5 w-5"
                    />
                    Demo Recipient: {matchedRecipient.fullName}
                  </p>
                  <p className="mt-0.5 text-[#425466]">
                    {getCountryName(matchedRecipient.country)} ·{" "}
                    <span className="font-mono">
                      {matchedRecipient.walletNumber}
                    </span>
                  </p>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="tx-amount">Amount (USD)</Label>
                  <Input
                    id="tx-amount"
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tx-idem">Idempotency Key</Label>
                  <Input
                    id="tx-idem"
                    value={idempotencyKey}
                    readOnly
                    className="font-mono text-xs bg-[#f6f9fc]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tx-note">Transfer Reference Note</Label>
                <Input
                  id="tx-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Purpose of transfer"
                />
              </div>

              <Button
                type="submit"
                variant="accent"
                size="lg"
                className="w-full"
                disabled={recipientDirectory.length === 0 || busy}
              >
                <Send className="h-4 w-4" />
                Review Simulated Transfer
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Transaction Ledger Table */}
        <Card className="lg:col-span-7">
          <CardHeader className="border-b border-[#e3e8ee]">
            <CardTitle>USD Ledger Transaction History (IndexedDB)</CardTitle>
            <CardDescription>
              Simulated double-entry postings for {currentUser.email}.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              {currentTransactions.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#64748b]">
                  No transactions recorded yet.
                </div>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#e3e8ee] bg-[#f6f9fc] text-[11px] font-semibold uppercase tracking-wider text-[#697386]">
                    <tr>
                      <th className="px-4 py-3">Reference</th>
                      <th className="px-4 py-3">Details</th>
                      <th className="px-4 py-3 text-right">Amount (USD)</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e3e8ee]">
                    {currentTransactions.map((t) => {
                      const credit = isCreditType(t.transactionType, t.amount);
                      return (
                        <tr key={t.id} className="hover:bg-[#f6f9fc]">
                          <td className="px-4 py-3.5">
                            <p className="font-mono text-xs font-semibold text-[#0a2540]">
                              {t.reference}
                            </p>
                            <p className="text-[11px] text-[#697386]">
                              {new Date(t.createdAt).toLocaleDateString()}
                            </p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-[#0a2540]">
                              {t.counterpartyName ?? t.transactionType.replace(/_/g, " ")}
                            </p>
                            <p className="text-xs text-[#697386]">{t.description}</p>
                          </td>
                          <td
                            className={`px-4 py-3.5 text-right font-mono font-semibold tabular-nums ${
                              credit ? "text-emerald-700" : "text-[#0a2540]"
                            }`}
                          >
                            {credit ? "+" : "-"}
                            {formatMoney(Math.abs(t.amount), "USD")}
                          </td>
                          <td className="px-4 py-3.5">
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
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Modal open={confirmOpen} onOpenChange={setConfirmOpen}>
        <ModalContent
          title="Confirm Simulated USD Transfer"
          description="Verify recipient wallet and USD amount before posting to IndexedDB."
        >
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-[#e3e8ee] bg-[#f6f9fc] p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[#697386]">From Wallet</span>
                <span className="font-mono font-semibold">
                  {currentWallet.walletNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#697386]">To Recipient</span>
                <span className="font-semibold">
                  {matchedRecipient?.fullName} ({recipientWalletId})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#697386]">Simulated Amount</span>
                <span className="font-mono font-bold text-[#0066ff]">
                  {formatMoney(parsedAmount || 0, "USD")}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#697386]">Idempotency Lock</span>
                <span className="font-mono">{idempotencyKey}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmOpen(false)}>
                Cancel
              </Button>
              <Button variant="accent" disabled={busy} onClick={confirmTransfer}>
                {busy ? "Settling..." : "Confirm Simulated Transfer"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </ModalContent>
      </Modal>
    </PortalLayout>
  );
}
