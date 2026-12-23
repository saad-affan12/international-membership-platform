"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldAlert, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import {
  CorridorMarquee,
  MotionFadeIn,
  MotionStaggerItem,
} from "@/components/motion/motion-primitives";
import { HeroWorkstation } from "@/components/home/hero-workstation";
import { BentoArchitecture } from "@/components/home/bento-architecture";
import { CryptoEcosystemSection } from "@/components/home/crypto-ecosystem-section";
import { GlobalCorridorMap } from "@/components/home/global-corridor-map";
import { VaultShieldGlyph } from "@/components/ui/custom-icons";
import { useDemoPlatform } from "@/context/prototype-state";

export default function HomePage() {
  const { i18n, language } = useDemoPlatform();
  const corridors = [
    "DUBAI DIFC ↔ USD LEDGER",
    "ABU DHABI ADGM ↔ AED DISPLAY",
    "RIYADH ↔ SAR EQUIVALENT",
    "DOHA ↔ QAR EQUIVALENT",
    "MUMBAI ↔ INR EQUIVALENT",
    "KARACHI ↔ PKR EQUIVALENT",
    "LONDON ↔ CROSS-BORDER",
    "SINGAPORE ↔ TREASURY DESK",
  ];

  const steps = [
    {
      num: "01",
      title: "Register & Verify Email",
      text: "Applicants enter name, international phone, country, and password, then verify email ownership.",
    },
    {
      num: "02",
      title: "Submit Private KYC",
      text: "Upload passport or Emirates ID and address proof into private cloud storage for compliance review.",
    },
    {
      num: "03",
      title: "Submit Activation Hash",
      text: "Review admin-configured sandbox networks and submit a transaction hash for manual admin verification.",
    },
    {
      num: "04",
      title: "Transact in USD",
      text: "Track USD balances, inspect AED/SAR/QAR/INR/PKR equivalents, and run double-entry transfers.",
    },
  ];

  const securityChecklist = [
    "USD acts as the single source of truth so multi-currency rounding bugs never happen",
    "Database transactions & idempotency keys block duplicate transfers and negative balances",
    "Uploaded KYC documents stay strictly private—never exposed via public URLs",
    "Strict RBAC isolation separates customer wallets from administrative governance tools",
  ];

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-[#e2e8f0] fintech-hero-canvas">
          <div className="pointer-events-none absolute inset-0 fintech-grid-overlay" />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-24">
            <MotionFadeIn className="lg:col-span-6 space-y-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#bfdbfe] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0a2540] shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-[#0066ff]" />
                {i18n.heroEyebrow}
              </div>

              <h1 className="text-4xl font-extrabold tracking-[-0.04em] text-[#0a2540] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.03]">
                {language === "ar" ? (
                  i18n.heroHeadline
                ) : (
                  <>
                    Modern international treasury, built for{" "}
                    <span className="bg-gradient-to-r from-[#0066ff] to-[#0044b3] bg-clip-text text-transparent">
                      borderless scale.
                    </span>
                  </>
                )}
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#425466] sm:text-lg">
                {i18n.heroSubhead}
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <Button asChild size="lg" variant="accent">
                  <Link href="/register">
                    {i18n.heroPrimaryCta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/dashboard">{i18n.heroSecondaryCta}</Link>
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-6 border-t border-[#dbe3ee] pt-6 sm:max-w-md">
                <div>
                  <p className="font-mono text-2xl font-bold text-[#0a2540]">USD</p>
                  <p className="text-xs font-medium text-[#64748b]">Core Ledger</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-[#0a2540]">5</p>
                  <p className="text-xs font-medium text-[#64748b]">Display FX Views</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-bold text-[#0066ff]">25,000+</p>
                  <p className="text-xs font-medium text-[#64748b]">Target Scale</p>
                </div>
              </div>
            </MotionFadeIn>

            <div className="lg:col-span-6">
              <HeroWorkstation />
            </div>
          </div>
        </section>

        {/* Animated Corridor Marquee */}
        <section className="border-b border-[#e2e8f0] bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <CorridorMarquee items={corridors} />
          </div>
        </section>

        {/* Bento Architecture */}
        <BentoArchitecture />

        {/* Interactive Global Hub & Corridor Map */}
        <GlobalCorridorMap />

        {/* 20 Cryptocurrencies & 8 Wallet Providers Showcase */}
        <CryptoEcosystemSection />

        {/* How It Works */}
        <section className="border-y border-[#e2e8f0] bg-[#f6f9fc]">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 space-y-12">
            <MotionFadeIn className="max-w-2xl space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#0066ff]">
                Guided Onboarding Workflow
              </span>
              <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-[#0a2540]">
                Four controlled steps from registration to activation
              </h2>
            </MotionFadeIn>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, idx) => (
                <MotionStaggerItem key={s.num} index={idx}>
                  <div className="h-full rounded-2xl border border-[#e2e8f0] bg-white p-6 space-y-3 shadow-2xs hover:border-[#bfdbfe] transition-colors">
                    <span className="inline-flex rounded-full bg-[#eff6ff] border border-[#dbeafe] px-3 py-1 font-mono text-xs font-bold text-[#0066ff]">
                      STEP {s.num}
                    </span>
                    <h3 className="text-base font-bold text-[#0a2540]">{s.title}</h3>
                    <p className="text-sm leading-relaxed text-[#425466]">{s.text}</p>
                  </div>
                </MotionStaggerItem>
              ))}
            </div>
          </div>
        </section>

        {/* Security & Regulatory Notice */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <MotionFadeIn>
            <div className="grid gap-8 rounded-3xl bg-gradient-to-br from-[#081c31] via-[#0a2540] to-[#0f3459] p-8 text-white sm:p-12 lg:grid-cols-12 lg:items-center luxury-shadow">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-[#93c5fd]">
                  <VaultShieldGlyph className="h-4 w-4" />
                  Enterprise Security &amp; Governance
                </div>
                <h2 className="text-3xl font-extrabold tracking-tight">
                  Engineered for safety, auditability, and regulatory readiness
                </h2>
                <ul className="space-y-3 text-sm text-slate-200">
                  {securityChecklist.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#60a5fa]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-6 space-y-3 text-xs leading-relaxed text-amber-100">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                    <ShieldAlert className="h-4.5 w-4.5" />
                    Legal &amp; Compliance Disclaimer
                  </div>
                  <p>
                    This Zero-Config Demo Platform operates solely with simulated balances, local browser IndexedDB persistence, and placeholder crypto routes. It does not constitute regulatory authorization or financial licensing.
                  </p>
                  <p>
                    Before live deployment, the client must verify UAE licensing, AML/KYC governance, and regulated payment-provider approvals with qualified legal counsel.
                  </p>
                </div>
              </div>
            </div>
          </MotionFadeIn>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#e2e8f0] bg-[#f6f9fc] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0066ff]">
                <ShieldCheck className="h-4 w-4" />
                All Demo Modules Ready Now
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0a2540]">
                Explore the interactive User Dashboard, USD Wallet, 20 Cryptos &amp; KYC Portal
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Button asChild size="lg" variant="accent">
                <Link href="/register">Start Registration</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/login">Sign In to Demo</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
