"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Send } from "lucide-react";
import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { UserPortalShell } from "@/components/layout/user-portal-shell";
import { Button } from "@/components/ui/button";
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

function SendMoneyContent() {
  const {
    displayCurrency,
    snapshot,
    currentUser,
    currentWallet,
    executeWalletTransfer,
  } = useDemoPlatform();

  const recipientDirectory = useMemo(() => {
    if (!currentUser) return [];
    return snapshot.wallets
      .filter((w) => w.userId !== currentUser.id)
      .map((w) => {
        const u = snapshot.users.find((usr) => usr.id === w.userId);
        if (!u || u.accountStatus === "SUSPENDED" || u.role === "ADMIN") {
          return null;
        }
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
  const [note, setNote] = useState("Cross-border invoice settlement");
  const [idempotencyKey, setIdempotencyKey] = useState(
    () => `idem-${Date.now().toString().slice(-6)}`
  );
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger";
    text: string;
    reference?: string;
  } | null>(null);

  if (!currentUser || !currentWallet) return null;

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
        text: "Insufficient USD demo balance. Negative balances are blocked.",
      });
      return;
    }
    if (
      currentWallet &&
      recipientWalletId.trim().toUpperCase() === currentWallet.walletNumber
    ) {
      setFeedback({
        tone: "danger",
        text: "Cannot transfer to your own wallet.",
      });
      return;
    }
    if (!matchedRecipient) {
      setFeedback({
        tone: "danger",
        text: "Choose or enter a valid active recipient Wallet ID.",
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
        text: `Transfer settled in IndexedDB! Both sender and recipient balances updated cleanly.`,
        reference: res.data?.reference,
      });
      setIdempotencyKey(`idem-${Date.now().toString().slice(-6)}`);
    }
  }

  return (
    <UserPortalShell
      title="Send Money (Simulated Internal Transfers)"
      subtitle="Transfer demo USD instantly between platform member wallets with double-entry ledger locks."
    >
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-7">
          <CardHeader className="border-b border-[#e2e8f0]">
            <CardTitle>New Simulated USD Transfer</CardTitle>
            <CardDescription>
              Zero-fee demo transfers with idempotency keys and negative-balance protection.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5 space-y-4">
            {feedback && (
              <NoticeBanner
                tone={feedback.tone}
                title={
                  feedback.tone === "success"
                    ? `Settled · ${feedback.reference}`
                    : "Transfer Blocked"
                }
              >
                <p>{feedback.text}</p>
                {feedback.tone === "success" && (
                  <div className="mt-2">
                    <Button asChild size="sm" variant="outline">
                      <Link href="/transactions">View in Transaction History →</Link>
                    </Button>
                  </div>
                )}
              </NoticeBanner>
            )}

            <form onSubmit={openConfirmation} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="send-rec">Recipient Wallet Number</Label>
                <Input
                  id="send-rec"
                  required
                  value={recipientWalletId}
                  onChange={(e) => setRecipientWalletId(e.target.value)}
                  className="font-mono"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                  {recipientDirectory.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setRecipientWalletId(u.walletNumber)}
                      className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 text-left text-xs transition-colors cursor-pointer ${
                        recipientWalletId.trim().toUpperCase() === u.walletNumber
                          ? "border-[#0066ff] bg-[#eff6ff]"
                          : "border-[#e2e8f0] bg-[#f8fafd] hover:border-[#cbd5e1]"
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <FlagIcon countryCode={u.country} className="h-3.5 w-5" />
                        <span className="font-semibold text-[#0a2540] truncate">
                          {u.fullName}
                        </span>
                      </span>
                      <span className="font-mono text-[11px] text-[#64748b] shrink-0">
                        {u.walletNumber}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {matchedRecipient && (
                <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-3.5 py-2.5 text-xs flex items-center justify-between">
                  <span className="flex items-center gap-2 font-semibold text-[#0a2540]">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Verified Recipient: {matchedRecipient.fullName} (
                    {getCountryName(matchedRecipient.country)})
                  </span>
                  <span className="font-mono text-[#0066ff]">
                    {matchedRecipient.walletNumber}
                  </span>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="send-amt">Transfer Amount (USD)</Label>
                  <Input
                    id="send-amt"
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={amountInput}
                    onChange={(e) => setAmountInput(e.target.value)}
                    className="font-mono"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {[50, 100, 250, 500].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setAmountInput(String(v))}
                        className="rounded-md border border-[#e2e8f0] bg-[#f8fafd] px-2 py-0.5 font-mono text-[11px] font-semibold hover:border-[#0066ff] cursor-pointer"
                      >
                        ${v}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="send-idem">Idempotency Guard Key</Label>
                  <Input
                    id="send-idem"
                    value={idempotencyKey}
                    readOnly
                    className="font-mono text-xs bg-[#f6f9fc]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="send-note">Payment Reference / Note</Label>
                <Input
                  id="send-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Purpose of transfer"
                />
              </div>

              <Button type="submit" variant="accent" size="lg" className="w-full">
                <Send className="h-4 w-4" />
                Review Transfer Details
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="bg-gradient-to-br from-[#07192e] to-[#0a2540] text-white rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                  Available Demo Balance
                </p>
                <p className="mt-1 font-mono text-3xl font-extrabold">
                  <AnimatedMetricValue
                    value={currentWallet.demoBalance}
                    prefix="$"
                    suffix=" USD"
                  />
                </p>
              </div>
              <DoubleEntryGlyph className="h-6 w-6 text-[#60a5fa]" />
            </div>
          </CardHeader>
          <CardContent className="pt-5 space-y-3 text-xs text-[#425466]">
            <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-4 space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#0a2540]">
                Live Corridor Settlement Breakdown
              </p>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Principal Sent</span>
                <span className="font-mono font-bold text-[#0a2540]">
                  {formatMoney(Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0, "USD")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Internal Vaultline Fee</span>
                <span className="font-mono font-bold text-emerald-700">$0.00 (Free)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Settlement Speed</span>
                <span className="font-semibold text-[#0066ff]">Instant Atomic Lock</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#e2e8f0] pt-2.5">
                <span className="flex items-center gap-2 font-semibold text-[#0a2540]">
                  <CurrencyFlagIcon currency={displayCurrency} className="h-3.5 w-5" />
                  Recipient Display View
                </span>
                <span className="font-mono text-sm font-extrabold text-[#0066ff]">
                  ≈{" "}
                  {formatMoney(
                    convertUsdToDisplay(
                      Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0,
                      displayCurrency
                    ),
                    displayCurrency
                  )}
                </span>
              </div>
            </div>
            <p className="leading-relaxed">
              Every demo transfer creates paired debit and credit records inside browser IndexedDB, updates both wallets atomically, and records an entry in the Audit Trail.
            </p>
          </CardContent>
        </Card>
      </div>

      <Modal open={confirmOpen} onOpenChange={setConfirmOpen}>
        <ModalContent
          title="Confirm Demo Transfer"
          description="Verify recipient wallet and USD amount before execution."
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
                <span className="text-[#697386]">Amount</span>
                <span className="font-mono font-bold text-[#0066ff]">
                  {formatMoney(parsedAmount || 0, "USD")}
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setConfirmOpen(false)}>
                Cancel
              </Button>
              <Button variant="accent" disabled={busy} onClick={confirmTransfer}>
                {busy ? "Settling..." : "Confirm & Send"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </ModalContent>
      </Modal>
    </UserPortalShell>
  );
}

export default function SendMoneyPage() {
  return (
    <DemoRouteGuard requiredRole="USER">
      <SendMoneyContent />
    </DemoRouteGuard>
  );
}
