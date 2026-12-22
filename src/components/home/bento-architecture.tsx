"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Play } from "lucide-react";
import {
  AnimatedMetricValue,
  MotionFadeIn,
} from "@/components/motion/motion-primitives";
import {
  CorridorGlobeGlyph,
  CurrencyPrismGlyph,
  DoubleEntryGlyph,
  HashVerifyGlyph,
  KycVaultGlyph,
} from "@/components/ui/custom-icons";
import { CurrencyFlagIcon, FlagIcon } from "@/components/ui/flag-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  convertUsdToDisplay,
  DISPLAY_CURRENCY_LIST,
} from "@/data/currencies";

export function BentoArchitecture() {
  const [pulseCount, setPulseCount] = useState(1);
  const [calcUsd, setCalcUsd] = useState("10000");
  const numericCalc = Math.max(0, Number(calcUsd) || 0);

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 space-y-12">
      <MotionFadeIn className="max-w-2xl space-y-3">
        <span className="inline-flex items-center rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0066ff]">
          Institutional Architecture
        </span>
        <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-[#0a2540] sm:text-4xl">
          Built with financial controls from the ground up
        </h2>
        <p className="text-base text-[#425466]">
          Every component is engineered for auditability, clear currency separation, and controlled scale beyond 25,000 international accounts.
        </p>
      </MotionFadeIn>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Bento 1: Double-Entry Ledger Flow */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="lg:col-span-7 rounded-2xl border border-[#e2e8f0] bg-white p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 max-w-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eff6ff] text-[#0066ff]">
                <DoubleEntryGlyph className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-[#0a2540]">
                Atomic Double-Entry USD Ledger
              </h3>
              <p className="text-sm leading-relaxed text-[#425466]">
                Every simulated transfer locks balances inside a database transaction, blocks negative amounts, enforces idempotency keys, and records balanced debit &amp; credit entries.
              </p>
            </div>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setPulseCount((c) => c + 1)}
            >
              <Play className="h-3.5 w-3.5 text-[#0066ff]" />
              Animate Ledger
            </Button>
          </div>

          <motion.div
            key={pulseCount}
            initial={{ opacity: 0.5, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="grid gap-3 sm:grid-cols-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-4"
          >
            <div className="rounded-lg bg-white border border-[#e2e8f0] p-3.5 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748b]">
                1. Sender Debit
              </span>
              <p className="font-mono text-sm font-bold text-[#0a2540]">
                -$1,250.00 USD
              </p>
              <p className="font-mono text-[11px] text-[#64748b]">WLT-USD-884210</p>
            </div>

            <div className="rounded-lg bg-[#eff6ff] border border-[#bfdbfe] p-3.5 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0066ff]">
                2. Atomic Guard
              </span>
              <p className="text-xs font-bold text-[#0a2540] flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0066ff]" />
                Idempotency OK
              </p>
              <p className="font-mono text-[11px] text-[#425466]">
                Balance &ge; 0 Verified
              </p>
            </div>

            <div className="rounded-lg bg-white border border-[#e2e8f0] p-3.5 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                3. Recipient Credit
              </span>
              <p className="font-mono text-sm font-bold text-emerald-700">
                +$1,250.00 USD
              </p>
              <p className="font-mono text-[11px] text-[#64748b]">WLT-USD-741022</p>
            </div>
          </motion.div>
        </motion.div>

        {/* Bento 2: Private KYC Document Vault */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="lg:col-span-5 rounded-2xl bg-[#0a2540] p-6 sm:p-8 text-white flex flex-col justify-between space-y-6"
        >
          <div className="space-y-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#60a5fa]">
              <KycVaultGlyph className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold">Private KYC Document Vault</h3>
            <p className="text-sm leading-relaxed text-slate-300">
              Identity documents and proofs of address never use public links. Only authorized compliance admins review, approve, or reject with documented reasons.
            </p>
          </div>

          <div className="space-y-2">
            {[
              { file: "emirates-id-front.pdf", state: "Private Bucket (Stage 3)" },
              { file: "passport-biodata.pdf", state: "Admin Signed Access Only" },
            ].map((doc) => (
              <div
                key={doc.file}
                className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs"
              >
                <span className="font-mono text-slate-200">{doc.file}</span>
                <span className="font-semibold text-[#60a5fa]">{doc.state}</span>
              </div>
            ))}
          </div>

          <Link
            href="/kyc"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#60a5fa] hover:text-white transition-colors"
          >
            Inspect KYC &amp; Activation Flow
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>

        {/* Bento 3: Interactive 5-Currency Display Calculator */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="lg:col-span-5 rounded-2xl border border-[#e2e8f0] bg-[#f8fafd] p-6 sm:p-8 space-y-5"
        >
          <div className="space-y-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-[#e2e8f0] text-[#0066ff]">
              <CurrencyPrismGlyph className="h-6 w-6" />
            </div>
            <h3 className="text-xl font-bold text-[#0a2540]">
              Live Regional Display Preview
            </h3>
            <p className="text-xs text-[#425466]">
              Enter a USD balance to preview display-only conversions across all 5 supported regional currencies.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="bento-usd" className="flex items-center gap-1.5 text-xs font-semibold text-[#425466]">
              <FlagIcon countryCode="US" className="h-3.5 w-4.5" />
              USD Accounting Amount
            </label>
            <Input
              id="bento-usd"
              type="number"
              min="0"
              value={calcUsd}
              onChange={(e) => setCalcUsd(e.target.value)}
              className="font-mono font-bold bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            {DISPLAY_CURRENCY_LIST.filter((c) => !c.isPrimaryAccounting).map((c) => (
              <div
                key={c.code}
                className="rounded-xl border border-[#e2e8f0] bg-white px-3 py-2.5"
              >
                <p className="flex items-center gap-1.5 font-bold text-[#64748b]">
                  <CurrencyFlagIcon currency={c.code} className="h-3.5 w-4.5" />
                  {c.code}
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-[#0a2540]">
                  <AnimatedMetricValue
                    value={convertUsdToDisplay(numericCalc, c.code)}
                  />
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Bento 4: Manual Crypto Activation & 25,000+ Scale */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, delay: 0.14 }}
          className="lg:col-span-7 rounded-2xl border border-[#e2e8f0] bg-white p-6 sm:p-8 shadow-xs flex flex-col justify-between space-y-6"
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eff6ff] text-[#0066ff]">
                <HashVerifyGlyph className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-[#0a2540]">
                Manual Crypto Hash Verification
              </h3>
              <p className="text-sm leading-relaxed text-[#425466]">
                Admins configure supported tokens &amp; networks and manually approve submitted activation transaction hashes—zero invented blockchain confirmations.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eff6ff] text-[#0066ff]">
                <CorridorGlobeGlyph className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-[#0a2540]">
                25,000+ User Scalability Path
              </h3>
              <p className="text-sm leading-relaxed text-[#425466]">
                Planned PostgreSQL indexing, server-side pagination, rate limiting, audit logs, and modular SAP &amp; notification placeholders (Stages 2–7).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafd] px-4 py-3 text-xs">
            <span className="font-medium text-[#425466]">
              Explore admin controls for crypto addresses, KYC review, and wallet adjustments
            </span>
            <Button asChild size="sm" variant="default">
              <Link href="/admin">
                Open Admin Console
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
