"use client";

import { useState } from "react";
import { FileUp, LockKeyhole, ShieldCheck } from "lucide-react";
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
import { HashVerifyGlyph, KycVaultGlyph } from "@/components/ui/custom-icons";
import { FlagIcon } from "@/components/ui/flag-icons";
import { MotionFadeIn } from "@/components/motion/motion-primitives";
import { CryptoPaymentInterface } from "@/components/crypto/crypto-payment-interface";
import { INTERNATIONAL_COUNTRIES } from "@/data/currencies";
import { useDemoPlatform } from "@/context/prototype-state";

function getCountryName(code: string): string {
  return (
    INTERNATIONAL_COUNTRIES.find(
      (c) => c.code.toUpperCase() === code.toUpperCase()
    )?.name ?? code.toUpperCase()
  );
}

export function KycClient() {
  const {
    currentUser,
    currentKyc,
    currentCryptoSubmissions,
    submitKycApplication,
  } = useDemoPlatform();

  const [docType, setDocType] = useState<
    "Passport" | "Emirates ID" | "National ID"
  >("Emirates ID");
  const [docNumber, setDocNumber] = useState("784-1990-4821930-1");
  const [idFileName, setIdFileName] = useState("emirates-id-scan-demo.pdf");
  const [proofFileName, setProofFileName] = useState(
    "difc-tenancy-proof-demo.pdf"
  );
  const [submittingKyc, setSubmittingKyc] = useState(false);
  const [kycFeedback, setKycFeedback] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  if (!currentUser) {
    return null;
  }

  const kycStatus = currentKyc?.verificationStatus ?? "NOT_SUBMITTED";
  const countryName = getCountryLabel(currentUser.country);
  const latestCrypto = currentCryptoSubmissions[0];

  async function handleKycSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingKyc(true);
    setKycFeedback(null);
    const res = await submitKycApplication({
      documentType: docType,
      documentNumber: docNumber,
      idFileName,
      proofOfAddressFileName: proofFileName,
    });
    setSubmittingKyc(false);
    if (!res.ok) {
      setKycFeedback({
        tone: "danger",
        text: res.error ?? "Unable to save demo KYC submission.",
      });
    } else {
      setKycFeedback({
        tone: "success",
        text: "Demo KYC application submitted and persisted to IndexedDB! Log in as admin@demo.com to review & approve or reject it in /admin.",
      });
    }
  }

  return (
    <PortalLayout
      title="KYC Verification & Crypto Activation (Demo)"
      subtitle="Submit demo identity documents and simulated cryptocurrency payment references stored persistently in IndexedDB."
    >
      {/* Animated Onboarding Progress Rail */}
      <MotionFadeIn>
        <div className="grid gap-3 sm:grid-cols-3 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-2xs">
          <div className="flex items-center gap-3 rounded-xl bg-[#f8fafd] px-4 py-3 border border-[#e2e8f0]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#0066ff]">
              <KycVaultGlyph className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                Step 1 · Demo KYC Status
              </p>
              <p className="text-xs font-bold text-[#0a2540]">
                {kycStatus.replace(/_/g, " ")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-[#f8fafd] px-4 py-3 border border-[#e2e8f0]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#0066ff]">
              <HashVerifyGlyph className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                Step 2 · Crypto Activation (DEMO)
              </p>
              <p className="text-xs font-bold text-[#0a2540]">
                {latestCrypto
                  ? latestCrypto.status.replace(/_/g, " ")
                  : currentUser.accountStatus === "ACTIVE"
                  ? "ACTIVATED (DEMO)"
                  : "AWAITING SUBMISSION"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-[#0a2540] px-4 py-3 text-white">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#60a5fa]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                Step 3 · Account Standing
              </p>
              <p className="text-xs font-bold text-white">
                {currentUser.accountStatus.replace(/_/g, " ")}
              </p>
            </div>
          </div>
        </div>
      </MotionFadeIn>

      {/* Section 1: Private Identity Verification (KYC) */}
      <Card>
        <CardHeader className="border-b border-[#e3e8ee] flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>1. Identity Verification (Demo KYC)</CardTitle>
            <CardDescription>
              Documents stay strictly local in browser IndexedDB for client demonstration (no public URLs).
            </CardDescription>
          </div>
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
            {kycStatus.replace(/_/g, " ")}
          </Badge>
        </CardHeader>

        <CardContent className="pt-5 space-y-4">
          {kycFeedback && (
            <NoticeBanner tone={kycFeedback.tone}>{kycFeedback.text}</NoticeBanner>
          )}
          {kycStatus === "REJECTED" && currentKyc?.rejectionReason && (
            <NoticeBanner tone="danger" title="Compliance Rejection Reason">
              {currentKyc.rejectionReason}
            </NoticeBanner>
          )}

          <form onSubmit={handleKycSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label>Full Legal Name</Label>
                <Input value={currentUser.fullName} disabled />
              </div>
              <div className="space-y-1.5">
                <Label>Jurisdiction</Label>
                <div className="flex h-10 items-center gap-2 rounded-lg border border-[#d2dae4] bg-[#f6f9fc] px-3.5 text-sm text-[#0a2540]">
                  <FlagIcon countryCode={currentUser.country} className="h-4 w-5.5" />
                  <span className="truncate">{countryName}</span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="kyc-type">Document Type</Label>
                <Select
                  id="kyc-type"
                  value={docType}
                  onChange={(e) =>
                    setDocType(
                      e.target.value as
                        | "Passport"
                        | "Emirates ID"
                        | "National ID"
                    )
                  }
                >
                  <option value="Emirates ID">Emirates ID</option>
                  <option value="Passport">International Passport</option>
                  <option value="National ID">National ID</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="kyc-num">Document Number</Label>
                <Input
                  id="kyc-num"
                  required
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-[#f6f9fc] p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0a2540]">
                  <FileUp className="h-4 w-4 text-[#0066ff]" />
                  Identity Document (Demo Metadata)
                </div>
                <input
                  type="file"
                  aria-label="Upload Identity Document"
                  onChange={(e) =>
                    setIdFileName(
                      e.target.files?.[0]?.name || "id-scan-demo.pdf"
                    )
                  }
                  className="block w-full text-xs text-[#425466]"
                />
                <p className="font-mono text-[11px] text-[#697386] truncate">
                  Selected: {idFileName}
                </p>
              </div>

              <div className="rounded-xl border border-dashed border-[#cbd5e1] bg-[#f6f9fc] p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0a2540]">
                  <LockKeyhole className="h-4 w-4 text-[#0066ff]" />
                  Proof of Address (Demo Metadata)
                </div>
                <input
                  type="file"
                  aria-label="Upload Proof of Address"
                  onChange={(e) =>
                    setProofFileName(
                      e.target.files?.[0]?.name || "address-proof-demo.pdf"
                    )
                  }
                  className="block w-full text-xs text-[#425466]"
                />
                <p className="font-mono text-[11px] text-[#697386] truncate">
                  Selected: {proofFileName}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <Button type="submit" variant="accent" disabled={submittingKyc}>
                {submittingKyc ? "Submitting Demo KYC..." : "Submit Demo KYC Application"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Section 2: Full-Width 20-Asset DEMO Crypto Payment Experience */}
      <Card>
        <CardHeader className="border-b border-[#e3e8ee] flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>
              2. Crypto Account Activation &amp; Multi-Chain Payment Interface (DEMO)
            </CardTitle>
            <CardDescription>
              Select from 20 official cryptocurrencies, pick a network, scan/inspect the DEMO QR code, and submit for manual Admin verification.
            </CardDescription>
          </div>
          <Badge variant={currentUser.accountStatus === "ACTIVE" ? "success" : "blue"}>
            {currentUser.accountStatus === "ACTIVE" ? "ACTIVE" : "DEMO MODE"}
          </Badge>
        </CardHeader>

        <CardContent className="pt-6">
          <CryptoPaymentInterface
            mode="portal"
            accountStatus={currentUser.accountStatus}
          />
        </CardContent>
      </Card>
    </PortalLayout>
  );
}

function getCountryLabel(code: string) {
  return getCountryName(code);
}
