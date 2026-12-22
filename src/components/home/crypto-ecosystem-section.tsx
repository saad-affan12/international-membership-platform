"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MotionFadeIn } from "@/components/motion/motion-primitives";
import { CryptoPaymentInterface } from "@/components/crypto/crypto-payment-interface";

export function CryptoEcosystemSection() {
  return (
    <section
      id="crypto-payment-demo"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 space-y-10"
    >
      <MotionFadeIn className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#0066ff]">
            Multi-Chain Crypto Payment Experience · DEMO
          </span>
          <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-[#0a2540]">
            20 official cryptocurrencies, live demo checkout &amp; 8 supported wallets
          </h2>
          <p className="text-sm sm:text-base text-[#425466]">
            Select any cryptocurrency below to inspect its supported blockchain routes, simulated USD conversion, DEMO receiving address, sample QR code, and manual reference verification flow.
          </p>
        </div>

        <Button asChild variant="outline" className="self-start lg:self-auto shrink-0">
          <Link href="/kyc">
            Open Full KYC &amp; Activation Page
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </MotionFadeIn>

      <CryptoPaymentInterface mode="showcase" accountStatus="PENDING_VERIFICATION" />
    </section>
  );
}
