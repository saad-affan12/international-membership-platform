"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Clock, Globe2, ShieldCheck } from "lucide-react";
import { MotionFadeIn } from "@/components/motion/motion-primitives";
import { FlagIcon } from "@/components/ui/flag-icons";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  convertUsdToDisplay,
  formatMoney,
  type DisplayCurrency,
} from "@/data/currencies";
import { useDemoPlatform } from "@/context/prototype-state";
import { cn } from "@/lib/utils";

interface CorridorHub {
  id: string;
  city: string;
  country: string;
  countryCode: string;
  corridorCode: string;
  x: number;
  y: number;
  currency: DisplayCurrency;
  etaLabel: string;
  settlementRail: string;
  complianceTier: string;
  sampleMonthlyUsd: string;
}

const DUBAI_HUB = { x: 492, y: 174 };

const CORRIDOR_HUBS: CorridorHub[] = [
  {
    id: "riyadh",
    city: "Riyadh",
    country: "Saudi Arabia",
    countryCode: "SA",
    corridorCode: "DXB → RUH",
    x: 468,
    y: 184,
    currency: "SAR",
    etaLabel: "Instant GCC Ref",
    settlementRail: "SARIE / USD Clearing Demo",
    complianceTier: "GCC Tier-1 KYB/KYC",
    sampleMonthlyUsd: "$84.2M",
  },
  {
    id: "doha",
    city: "Doha",
    country: "Qatar",
    countryCode: "QA",
    corridorCode: "DXB → DOH",
    x: 484,
    y: 170,
    currency: "QAR",
    etaLabel: "Instant GCC Ref",
    settlementRail: "QCB / USD Ledger Demo",
    complianceTier: "GCC Tier-1 KYB/KYC",
    sampleMonthlyUsd: "$41.8M",
  },
  {
    id: "mumbai",
    city: "Mumbai",
    country: "India",
    countryCode: "IN",
    corridorCode: "DXB → BOM",
    x: 544,
    y: 196,
    currency: "INR",
    etaLabel: "~2–4 hrs (Est.)",
    settlementRail: "South Asia Treasury Ref",
    complianceTier: "Standard Enhanced Due Diligence",
    sampleMonthlyUsd: "$112.5M",
  },
  {
    id: "karachi",
    city: "Karachi",
    country: "Pakistan",
    countryCode: "PK",
    corridorCode: "DXB → KHI",
    x: 526,
    y: 178,
    currency: "PKR",
    etaLabel: "~2–4 hrs (Est.)",
    settlementRail: "PRI / USD Treasury Demo",
    complianceTier: "Standard Enhanced Due Diligence",
    sampleMonthlyUsd: "$67.4M",
  },
  {
    id: "london",
    city: "London",
    country: "United Kingdom",
    countryCode: "GB",
    corridorCode: "DXB → LHR",
    x: 374,
    y: 102,
    currency: "USD",
    etaLabel: "Same-Day Wire Demo",
    settlementRail: "CHAPS / Multi-Rail USD",
    complianceTier: "UK FCA Alignment Ready",
    sampleMonthlyUsd: "$96.0M",
  },
  {
    id: "new-york",
    city: "New York",
    country: "United States",
    countryCode: "US",
    corridorCode: "DXB → JFK",
    x: 210,
    y: 132,
    currency: "USD",
    etaLabel: "FedWire Demo Slot",
    settlementRail: "Primary USD Treasury Anchor",
    complianceTier: "Institutional KYB",
    sampleMonthlyUsd: "$148.9M",
  },
  {
    id: "singapore",
    city: "Singapore",
    country: "Singapore",
    countryCode: "SG",
    corridorCode: "DXB → SIN",
    x: 618,
    y: 230,
    currency: "USD",
    etaLabel: "APAC Window",
    settlementRail: "MAS-Aligned Treasury Ref",
    complianceTier: "APAC Verified",
    sampleMonthlyUsd: "$73.1M",
  },
];

const USD_AMOUNTS = [1000, 10000, 50000, 100000];

export function GlobalCorridorMap() {
  const { i18n, currentUser } = useDemoPlatform();
  const [selectedHubId, setSelectedHubId] = useState<string>("riyadh");
  const [allocationUsd, setAllocationUsd] = useState<number>(10000);

  const selectedHub =
    CORRIDOR_HUBS.find((h) => h.id === selectedHubId) ?? CORRIDOR_HUBS[0];
  const convertedValue = convertUsdToDisplay(allocationUsd, selectedHub.currency);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
      <MotionFadeIn className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0066ff]">
            <Globe2 className="h-3.5 w-3.5" />
            {i18n.corridorEyebrow}
          </span>
          <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-[#0a2540]">
            {i18n.corridorTitle}
          </h2>
          <p className="text-sm sm:text-base text-[#425466]">
            {i18n.corridorSubtitle}
          </p>
        </div>

        <Badge variant="navy" className="self-start lg:self-auto">
          DIFC HUB · SIMULATED CORRIDOR DATA
        </Badge>
      </MotionFadeIn>

      <div className="grid gap-6 lg:grid-cols-12 items-stretch">
        {/* Left: Stylized SVG World Hub Map */}
        <div className="lg:col-span-7 relative overflow-hidden rounded-3xl border border-[#0f2947] bg-gradient-to-br from-[#07192e] via-[#0a2540] to-[#0f3459] p-5 sm:p-6 text-white luxury-shadow flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div className="flex items-center gap-2 text-xs">
              <FlagIcon countryCode="AE" className="h-4 w-5.5" />
              <span className="font-bold text-white">Dubai DIFC Origin Hub</span>
              <span className="font-mono text-[10px] text-[#93c5fd]">
                25.2048° N, 55.2708° E
              </span>
            </div>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
              7 Interactive Hubs
            </span>
          </div>

          <div className="relative my-3">
            <svg
              viewBox="0 0 800 320"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Interactive international settlement map centered on Dubai"
            >
              <defs>
                <radialGradient id="dubaiGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Subtle latitude/longitude grid */}
              <g stroke="rgba(255,255,255,0.06)" strokeWidth="1">
                {[64, 128, 192, 256].map((y) => (
                  <line key={y} x1="0" y1={y} x2="800" y2={y} />
                ))}
                {[100, 200, 300, 400, 500, 600, 700].map((x) => (
                  <line key={x} x1={x} y1="0" x2={x} y2="320" />
                ))}
              </g>

              {/* Stylized Minimalist Continent Silhouettes */}
              <g fill="rgba(148,163,184,0.16)" stroke="rgba(148,163,184,0.25)" strokeWidth="0.75">
                {/* North America */}
                <path d="M90,72 L245,62 L270,115 L235,162 L185,175 L138,145 L100,110 Z" />
                {/* South America */}
                <path d="M215,185 L278,195 L292,245 L252,298 L225,280 L212,225 Z" />
                {/* Europe */}
                <path d="M350,68 L455,60 L470,112 L420,128 L358,120 Z" />
                {/* Africa */}
                <path d="M362,135 L468,138 L495,195 L452,275 L408,268 L372,202 Z" />
                {/* Middle East & Asia */}
                <path d="M460,122 L665,78 L712,138 L660,210 L592,228 L525,208 L468,184 Z" />
                {/* Australia */}
                <path d="M625,244 L710,242 L724,284 L652,294 L622,268 Z" />
              </g>

              {/* Connection Arcs from Dubai */}
              {CORRIDOR_HUBS.map((hub) => {
                const isSelected = hub.id === selectedHub.id;
                const midX = (DUBAI_HUB.x + hub.x) / 2;
                const midY =
                  Math.min(DUBAI_HUB.y, hub.y) -
                  Math.max(24, Math.abs(hub.x - DUBAI_HUB.x) * 0.16);
                const d = `M ${DUBAI_HUB.x} ${DUBAI_HUB.y} Q ${midX} ${midY} ${hub.x} ${hub.y}`;
                return (
                  <g key={hub.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke={isSelected ? "#38bdf8" : "rgba(96,165,250,0.28)"}
                      strokeWidth={isSelected ? 2.6 : 1.2}
                      strokeDasharray={isSelected ? "none" : "4 4"}
                    />
                    {isSelected && (
                      <motion.path
                        d={d}
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="2.4"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.75, ease: "easeOut" }}
                      />
                    )}
                  </g>
                );
              })}

              {/* Dubai Center Pulse Node */}
              <circle cx={DUBAI_HUB.x} cy={DUBAI_HUB.y} r="22" fill="url(#dubaiGlow)" />
              <circle
                cx={DUBAI_HUB.x}
                cy={DUBAI_HUB.y}
                r="6"
                fill="#ffffff"
                stroke="#0066ff"
                strokeWidth="3"
              />
              <text
                x={DUBAI_HUB.x + 10}
                y={DUBAI_HUB.y + 4}
                fill="#ffffff"
                fontSize="10"
                fontWeight="700"
              >
                DXB
              </text>

              {/* Clickable Destination Hub Pins */}
              {CORRIDOR_HUBS.map((hub) => {
                const isSelected = hub.id === selectedHub.id;
                return (
                  <g
                    key={hub.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedHubId(hub.id)}
                  >
                    <circle
                      cx={hub.x}
                      cy={hub.y}
                      r={isSelected ? 11 : 7}
                      fill={isSelected ? "rgba(56,189,248,0.25)" : "transparent"}
                    />
                    <circle
                      cx={hub.x}
                      cy={hub.y}
                      r={isSelected ? 5.5 : 4}
                      fill={isSelected ? "#38bdf8" : "#93c5fd"}
                      stroke="#07192e"
                      strokeWidth="1.5"
                    />
                    <text
                      x={hub.x}
                      y={hub.y - 10}
                      textAnchor="middle"
                      fill={isSelected ? "#ffffff" : "#cbd5e1"}
                      fontSize={isSelected ? "10.5" : "9"}
                      fontWeight={isSelected ? "700" : "500"}
                    >
                      {hub.city}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Hub Quick Selector Pills */}
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
            {CORRIDOR_HUBS.map((hub) => {
              const active = hub.id === selectedHub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  onClick={() => setSelectedHubId(hub.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer",
                    active
                      ? "bg-[#0066ff] text-white shadow-sm"
                      : "bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white"
                  )}
                >
                  <FlagIcon countryCode={hub.countryCode} className="h-3 w-4" />
                  {hub.city}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Corridor Spotlight Calculator */}
        <motion.div
          key={selectedHub.id}
          initial={{ opacity: 0.7, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="lg:col-span-5 rounded-3xl border border-[#e2e8f0] bg-white p-6 sm:p-7 luxury-shadow flex flex-col justify-between space-y-5"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#f1f5f9] pb-4">
              <div className="flex items-center gap-3">
                <FlagIcon
                  countryCode={selectedHub.countryCode}
                  className="h-7 w-10 rounded-md shadow-xs"
                />
                <div>
                  <p className="font-mono text-[11px] font-bold text-[#0066ff]">
                    {selectedHub.corridorCode}
                  </p>
                  <h3 className="text-xl font-extrabold text-[#0a2540]">
                    {selectedHub.city}, {selectedHub.country}
                  </h3>
                </div>
              </div>
              <Badge variant="success">ACTIVE DEMO RAIL</Badge>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748b]">
                Simulated Treasury Amount (USD Ledger)
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {USD_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAllocationUsd(amt)}
                    className={cn(
                      "rounded-xl border py-2 font-mono text-xs font-bold transition-all cursor-pointer",
                      allocationUsd === amt
                        ? "border-[#0066ff] bg-[#eff6ff] text-[#0066ff]"
                        : "border-[#e2e8f0] bg-[#f8fafd] text-[#425466] hover:border-[#cbd5e1]"
                    )}
                  >
                    ${(amt / 1000).toFixed(0)}k
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#bfdbfe] bg-[#f8fbff] p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-[#425466]">
                <span>Primary Accounting Settlement</span>
                <span className="font-mono font-bold text-[#0a2540]">
                  {formatMoney(allocationUsd, "USD")}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#dbeafe] pt-2">
                <span className="text-xs font-semibold text-[#0066ff]">
                  Local Display Equivalent ({selectedHub.currency})
                </span>
                <span className="font-mono text-lg font-extrabold text-[#0066ff]">
                  ≈ {formatMoney(convertedValue, selectedHub.currency)}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-[#f8fafd] px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 text-[#64748b]">
                  <Clock className="h-3.5 w-3.5 text-[#0066ff]" />
                  Target Speed
                </span>
                <span className="font-semibold text-[#0a2540]">
                  {selectedHub.etaLabel}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#f8fafd] px-3.5 py-2.5">
                <span className="flex items-center gap-1.5 text-[#64748b]">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Governance
                </span>
                <span className="font-semibold text-[#0a2540]">
                  {selectedHub.complianceTier}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-[#f8fafd] px-3.5 py-2.5">
                <span className="text-[#64748b]">Demo Corridor Volume</span>
                <span className="font-mono font-bold text-[#0a2540]">
                  {selectedHub.sampleMonthlyUsd} / mo
                </span>
              </div>
            </div>
          </div>

          <Button asChild variant="accent" size="lg" className="w-full">
            <Link
              href={
                currentUser
                  ? currentUser.role === "ADMIN"
                    ? "/admin"
                    : "/send"
                  : "/register"
              }
            >
              {currentUser
                ? currentUser.role === "ADMIN"
                  ? "Open Admin Console"
                  : "Simulate Transfer Now"
                : "Open Free Demo Account"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
