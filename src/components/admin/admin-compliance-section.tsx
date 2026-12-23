"use client";

import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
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
import { Input, Label } from "@/components/ui/input";
import { Modal, ModalContent } from "@/components/ui/modal";
import { NoticeBanner } from "@/components/ui/alert";
import { FlagIcon } from "@/components/ui/flag-icons";
import { CryptoTokenIcon, NetworkBadge, WalletBrandIcon } from "@/components/ui/crypto-icons";
import { INTERNATIONAL_COUNTRIES } from "@/data/currencies";
import { useDemoPlatform } from "@/context/prototype-state";
import type { DemoUserRecord } from "@/lib/repositories/demo-repository";

function getCountryName(code: string): string {
  return (
    INTERNATIONAL_COUNTRIES.find(
      (c) => c.code.toUpperCase() === code.toUpperCase()
    )?.name ?? code.toUpperCase()
  );
}

export function AdminKycSection() {
  const { snapshot, adminReviewKyc } = useDemoPlatform();
  const [filter, setFilter] = useState<string>("ALL");
  const [rejectingUser, setRejectingUser] = useState<DemoUserRecord | null>(null);
  const [rejectionReason, setRejectionReason] = useState(
    "Document image blurry or expired (Demo Review)."
  );
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  const items = useMemo(() => {
    const rank = (s: string) =>
      s === "PENDING_REVIEW" ? 0 : s === "REJECTED" ? 1 : s === "NOT_SUBMITTED" ? 2 : 3;
    return snapshot.users
      .map((user) => ({
        user,
        kyc: snapshot.kycApplications.find((k) => k.userId === user.id) ?? null,
      }))
      .filter(({ kyc }) => {
        const st = kyc?.verificationStatus ?? "NOT_SUBMITTED";
        return filter === "ALL" || st === filter;
      })
      .sort(
        (a, b) =>
          rank(a.kyc?.verificationStatus ?? "NOT_SUBMITTED") -
          rank(b.kyc?.verificationStatus ?? "NOT_SUBMITTED")
      );
  }, [snapshot.users, snapshot.kycApplications, filter]);

  return (
    <AdminPortalShell
      title="KYC Management"
      subtitle="Inspect submitted identity documents and approve or reject KYC compliance applications."
    >
      {feedback && <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>}

      <Card>
        <CardHeader className="border-b border-[#e3e8ee] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle>KYC Compliance Queue ({items.length})</CardTitle>
            <CardDescription>Approving KYC activates pending accounts automatically.</CardDescription>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["ALL", "PENDING_REVIEW", "APPROVED", "REJECTED", "NOT_SUBMITTED"].map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    filter === f
                      ? "bg-[#0a2540] border-[#0a2540] text-white"
                      : "bg-white border-[#e2e8f0] text-[#425466]"
                  }`}
                >
                  {f.replace(/_/g, " ")}
                </button>
              )
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0 divide-y divide-[#e3e8ee]">
          {items.map(({ user, kyc }) => {
            const status = kyc?.verificationStatus ?? "NOT_SUBMITTED";
            return (
              <div
                key={user.id}
                className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <FlagIcon countryCode={user.country} className="h-3.5 w-5" />
                    <span className="font-bold text-[#0a2540]">{user.fullName}</span>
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
                    {kyc?.documentNumberMasked ? `(${kyc.documentNumberMasked})` : ""}
                  </p>
                  {(kyc?.idFileName || kyc?.proofOfAddressFileName) && (
                    <p className="font-mono text-[11px] text-[#697386]">
                      Demo Docs: {kyc.idFileName} | {kyc.proofOfAddressFileName}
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
                    onClick={async () => {
                      const res = await adminReviewKyc({
                        userId: user.id,
                        decision: "APPROVED",
                      });
                      setFeedback(
                        res.ok
                          ? { tone: "success", text: `Approved KYC for ${user.email}.` }
                          : { tone: "danger", text: res.error ?? "Failed." }
                      );
                    }}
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
                          "Document image blurry or expired (Demo Review)."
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

      <Modal
        open={Boolean(rejectingUser)}
        onOpenChange={(o) => !o && setRejectingUser(null)}
      >
        <ModalContent
          title={`Reject KYC · ${rejectingUser?.fullName ?? ""}`}
          description="Document a rejection reason stored in IndexedDB."
        >
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="kyc-r-input">Rejection Reason</Label>
              <Input
                id="kyc-r-input"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setRejectingUser(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                disabled={!rejectionReason.trim()}
                onClick={async () => {
                  if (!rejectingUser) return;
                  const res = await adminReviewKyc({
                    userId: rejectingUser.id,
                    decision: "REJECTED",
                    rejectionReason,
                  });
                  setRejectingUser(null);
                  setFeedback(
                    res.ok
                      ? { tone: "success", text: "KYC marked REJECTED with reason." }
                      : { tone: "danger", text: res.error ?? "Failed." }
                  );
                }}
              >
                Confirm Rejection
              </Button>
            </div>
          </div>
        </ModalContent>
      </Modal>
    </AdminPortalShell>
  );
}

export function AdminActivationsSection() {
  const {
    snapshot,
    adminSetAccountStatus,
    adminReviewCryptoActivation,
  } = useDemoPlatform();
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  const pendingAccounts = snapshot.users.filter(
    (u) => u.accountStatus === "PENDING_VERIFICATION"
  );

  return (
    <AdminPortalShell
      title="Account Activation"
      subtitle="Activate pending member accounts and manually verify submitted cryptocurrency activation hashes."
    >
      {feedback && <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>}

      <div className="space-y-6">
        <Card>
          <CardHeader className="border-b border-[#e3e8ee]">
            <CardTitle>
              Pending Account Activations ({pendingAccounts.length})
            </CardTitle>
            <CardDescription>
              Accounts awaiting manual activation review.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#e3e8ee]">
            {pendingAccounts.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#64748b]">
                All member accounts are currently active or reviewed.
              </div>
            ) : (
              pendingAccounts.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-5"
                >
                  <div>
                    <p className="font-bold text-[#0a2540]">{u.fullName}</p>
                    <p className="font-mono text-xs text-[#64748b]">
                      {u.email} · {u.country}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="accent"
                      onClick={async () => {
                        await adminSetAccountStatus({
                          userId: u.id,
                          accountStatus: "ACTIVE",
                        });
                        setFeedback({
                          tone: "success",
                          text: `Activated ${u.email}.`,
                        });
                      }}
                    >
                      <Check className="h-4 w-4" />
                      Activate Account
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={async () => {
                        await adminSetAccountStatus({
                          userId: u.id,
                          accountStatus: "SUSPENDED",
                        });
                        setFeedback({
                          tone: "success",
                          text: `Suspended ${u.email}.`,
                        });
                      }}
                    >
                      Suspend
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-[#e3e8ee]">
            <CardTitle>
              Crypto Activation Hash Queue ({snapshot.cryptoSubmissions.length})
            </CardTitle>
            <CardDescription>
              Manual administrator verification of simulated cryptocurrency references.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#e3e8ee]">
            {snapshot.cryptoSubmissions.map((sub) => {
              const owner = snapshot.users.find((u) => u.id === sub.userId);
              return (
                <div
                  key={sub.id}
                  className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5"
                >
                  <div className="flex items-start gap-3">
                    <CryptoTokenIcon symbol={sub.tokenSymbol} className="h-9 w-9" />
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
                          {sub.status}
                        </Badge>
                      </div>
                      <p className="font-mono text-xs text-[#0066ff] break-all">
                        {sub.cryptoUnits} (${sub.amountUsd.toFixed(2)} USD) · Ref: {sub.txHash}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="accent"
                      onClick={async () => {
                        await adminReviewCryptoActivation({
                          submissionId: sub.id,
                          decision: "ACTIVATED",
                          note: "Manual hash verified (Demo)",
                        });
                        setFeedback({
                          tone: "success",
                          text: `Approved crypto activation for ${owner?.email ?? sub.userId}.`,
                        });
                      }}
                    >
                      <Check className="h-4 w-4" />
                      Approve &amp; Activate
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={async () => {
                        await adminReviewCryptoActivation({
                          submissionId: sub.id,
                          decision: "REJECTED",
                          note: "Hash verification declined (Demo)",
                        });
                        setFeedback({
                          tone: "success",
                          text: `Rejected crypto activation request.`,
                        });
                      }}
                    >
                      <X className="h-4 w-4 text-rose-600" />
                      Reject
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </AdminPortalShell>
  );
}
