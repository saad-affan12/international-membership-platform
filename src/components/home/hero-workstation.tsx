"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { AnimatedMetricValue } from "@/components/motion/motion-primitives";
import {
  CorridorGlobeGlyph,
  CurrencyPrismGlyph,
  VaultShieldGlyph,
} from "@/components/ui/custom-icons";
import { CurrencyFlagIcon, FlagIcon } from "@/components/ui/flag-icons";
import {
  convertUsdToDisplay,
  DEMO_EXCHANGE_RATE_SOURCE,
  DEMO_EXCHANGE_RATE_UPDATED_AT,
  DISPLAY_CURRENCY_LIST,
  SUPPORTED_DISPLAY_CURRENCIES,
  type DisplayCurrency,
} from "@/data/currencies";

const PRESET_USD_BALANCES = [14850, 48200, 125000];

export function HeroWorkstation() {
  const [selectedUsd, setSelectedUsd] = useState<number>(14850);
  const [currency, setCurrency] = useState<DisplayCurrency>("AED");

  const converted = convertUsdToDisplay(selectedUsd, currency);
  const rateMeta = SUPPORTED_DISPLAY_CURRENCIES[currency];

  return (
    <div className="relative">
      {/* Soft Glow Behind Card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#0066ff]/10 via-transparent to-[#0a2540]/10 blur-2xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative rounded-2xl border border-[#dbe3ee] bg-white/95 p-5 sm:p-6 luxury-shadow space-y-5 backdrop-blur-sm"
      >
        {/* Top Midnight Navy Treasury Card */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#0a2540] via-[#0e3154] to-[#081c31] p-5 sm:p-6 text-white shadow-md">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#0066ff]/25 blur-2xl"
          />

          <div className="relative flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-[#60a5fa] border border-white/10">
                <VaultShieldGlyph className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                  Primary Accounting Wallet
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-[#93c5fd]">
                  <FlagIcon countryCode="US" className="h-3 w-4" />
                  WLT-USD-884210 ·
                  <FlagIcon countryCode="AE" className="h-3 w-4" />
                  DIFC Dubai
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Active (Demo)
            </span>
          </div>

          <div className="relative mt-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs text-slate-300">Available Ledger Balance</p>
              <p className="mt-1 font-mono text-3xl sm:text-4xl font-bold tracking-tight text-white">
                <AnimatedMetricValue value={selectedUsd} prefix="$" suffix=" USD" />
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-white/10 p-1 border border-white/10">
              {PRESET_USD_BALANCES.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setSelectedUsd(amt)}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                    selectedUsd === amt
                      ? "bg-[#0066ff] text-white"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  ${(amt / 1000).toFixed(0)}k
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Display-Only Currency Conversion Strip */}
        <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0a2540]">
              <CurrencyPrismGlyph className="h-4.5 w-4.5 text-[#0066ff]" />
              <span>Display-Only Regional Equivalent</span>
            </div>

            <div className="flex flex-wrap gap-1">
              {DISPLAY_CURRENCY_LIST.filter((c) => !c.isPrimaryAccounting).map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-all cursor-pointer ${
                    currency === c.code
                      ? "bg-[#0066ff] text-white shadow-xs"
                      : "bg-white text-[#425466] border border-[#e2e8f0] hover:border-[#94a3b8]"
                  }`}
                >
                  <CurrencyFlagIcon currency={c.code} className="h-3 w-4" />
                  {c.code}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[#e2e8f0] pt-3">
            <p className="flex items-center gap-2 font-mono text-2xl font-bold text-[#0066ff]">
              <CurrencyFlagIcon currency={currency} className="h-4.5 w-6" />
              <span>≈ <AnimatedMetricValue value={converted} suffix={` ${currency}`} /></span>
            </p>
            <span className="font-mono text-[11px] text-[#64748b]">
              1 USD = {rateMeta.rateFromUsd} {currency}
            </span>
          </div>

          <p className="text-[11px] text-[#64748b]">
            {DEMO_EXCHANGE_RATE_SOURCE} · {new Date(DEMO_EXCHANGE_RATE_UPDATED_AT).toUTCString()}
          </p>
        </div>

        {/* Bottom Status Bar & Quick Links */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <Link
            href="/wallet"
            className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 hover:border-[#0066ff] hover:bg-[#f6f9fc] transition-colors group"
          >
            <div>
              <p className="font-semibold text-[#0a2540] group-hover:text-[#0066ff]">
                USD Transfers
              </p>
              <p className="text-[11px] text-[#64748b]">Double-entry ledger</p>
            </div>
            <ArrowRight className="h-4 w-4 text-[#64748b] group-hover:text-[#0066ff] group-hover:translate-x-0.5 transition-transform" />
          </Link>

          <Link
            href="/kyc"
            className="flex items-center justify-between rounded-xl border border-[#e2e8f0] bg-white px-4 py-3 hover:border-[#0066ff] hover:bg-[#f6f9fc] transition-colors group"
          >
            <div>
              <p className="font-semibold text-[#0a2540] group-hover:text-[#0066ff]">
                KYC &amp; Activation
              </p>
              <p className="text-[11px] text-[#64748b]">Manual review queue</p>
            </div>
            <ArrowRight className="h-4 w-4 text-[#64748b] group-hover:text-[#0066ff] group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="flex items-center justify-between border-t border-[#e2e8f0] pt-3 text-[11px] text-[#64748b]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0a2540]">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Negative balances &amp; duplicate transfers blocked
          </span>
          <span className="inline-flex items-center gap-1 font-mono">
            <CorridorGlobeGlyph className="h-3.5 w-3.5 text-[#0066ff]" />
            25k+ Scale
          </span>
        </div>
      </motion.div>
    </div>
  );
}
