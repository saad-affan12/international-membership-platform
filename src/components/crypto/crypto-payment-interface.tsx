"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Info,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { NoticeBanner } from "@/components/ui/alert";
import {
  BlockchainNetworkIcon,
  CryptoTokenIcon,
  NetworkBadge,
  WalletBrandIcon,
} from "@/components/ui/crypto-icons";
import { DemoPaymentQrCode } from "@/components/crypto/demo-qr-code";
import {
  BLOCKCHAIN_NETWORKS,
  CRYPTO_ASSETS,
  formatDemoCryptoPrice,
  formatEstimatedCryptoUnits,
  SANDBOX_CRYPTO_PAYMENT_ROUTES,
  SUPPORTED_WALLETS,
  type CryptoTicker,
  type WalletProviderId,
} from "@/data/crypto-catalog";
import { useDemoPlatform } from "@/context/prototype-state";
import { cn } from "@/lib/utils";

interface SimulatedHashSubmission {
  id: string;
  tokenSymbol: CryptoTicker;
  tokenName: string;
  network: string;
  standard: string;
  walletId?: WalletProviderId;
  walletName?: string;
  txHash: string;
  amountUsd: number;
  cryptoUnits: string;
  status: "PENDING_MANUAL_REVIEW" | "ACTIVATED" | "REJECTED";
  submittedAt: string;
}

const PRESET_USD_AMOUNTS = [100, 250, 500, 1000];

function MiniSparkline({
  changePct,
  ticker,
}: {
  changePct: number;
  ticker: string;
}) {
  const positive = changePct >= 0;
  // Deterministic 7-point SVG polyline shaped by asset ticker & 24h delta
  const seed = ticker.charCodeAt(0) + (ticker.charCodeAt(1) || 0);
  const points = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const wave = Math.sin((seed + i * 1.3) * 1.7) * 4;
    const slope = positive ? -i * 1.9 : i * 1.9;
    const base = positive ? 20 : 8;
    const y = Math.max(3, Math.min(23, base + slope + wave));
    return `${i * 10},${y.toFixed(1)}`;
  });

  return (
    <svg
      viewBox="0 0 60 26"
      className="h-5 w-14 shrink-0"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={positive ? "#059669" : "#e11d48"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points.join(" ")}
      />
    </svg>
  );
}

function formatCountdown(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CryptoPaymentInterface({
  accountStatus = "PENDING_VERIFICATION",
  mode = "portal",
}: {
  accountStatus?: "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED";
  mode?: "showcase" | "portal";
}) {
  const detailsPanelRef = useRef<HTMLDivElement | null>(null);
  const {
    activeCryptoAssets,
    activePaymentRoutes,
    currentCryptoSubmissions,
    submitCryptoPayment,
  } = useDemoPlatform();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "ALL" | "Stablecoin" | "Layer 1" | "DeFi & Ecosystem"
  >("ALL");

  const [selectedTicker, setSelectedTicker] = useState<CryptoTicker>("USDT");
  const [selectedRouteId, setSelectedRouteId] = useState<string>(
    SANDBOX_CRYPTO_PAYMENT_ROUTES[0].id
  );
  const [selectedWalletId, setSelectedWalletId] = useState<WalletProviderId | "">(
    "trust"
  );

  const [amountUsd, setAmountUsd] = useState("250");
  const [customCryptoInput, setCustomCryptoInput] = useState<string | null>(null);
  const [rateLockSeconds, setRateLockSeconds] = useState(900);
  const [txHash, setTxHash] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentConfirmation, setRecentConfirmation] =
    useState<SimulatedHashSubmission | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setRateLockSeconds((prev) => (prev > 1 ? prev - 1 : 900));
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);
  const [submissions, setSubmissions] = useState<SimulatedHashSubmission[]>([]);

  const visibleSubmissions: SimulatedHashSubmission[] =
    mode === "portal"
      ? currentCryptoSubmissions.map((item) => ({
          id: item.id,
          tokenSymbol: item.tokenSymbol,
          tokenName: item.tokenName,
          network: item.network,
          standard: item.standard,
          walletId: item.walletProviderId,
          walletName: item.walletProviderName,
          txHash: item.txHash,
          amountUsd: item.amountUsd,
          cryptoUnits: item.cryptoUnits,
          status: item.status,
          submittedAt: item.submittedAt,
        }))
      : submissions;

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeCryptoAssets.filter((asset) => {
      if (categoryFilter !== "ALL" && asset.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const netNames = asset.networkIds
        .map((id) => BLOCKCHAIN_NETWORKS[id].displayLabel.toLowerCase())
        .join(" ");
      return (
        asset.name.toLowerCase().includes(q) ||
        asset.ticker.toLowerCase().includes(q) ||
        netNames.includes(q)
      );
    });
  }, [activeCryptoAssets, searchQuery, categoryFilter]);

  const selectedAsset = useMemo(
    () =>
      activeCryptoAssets.find((a) => a.ticker === selectedTicker) ??
      activeCryptoAssets[0] ??
      CRYPTO_ASSETS[0],
    [activeCryptoAssets, selectedTicker]
  );

  const availableRoutes = useMemo(() => {
    const routes = activePaymentRoutes.filter(
      (r) => r.tokenSymbol === selectedAsset.ticker
    );
    return routes.length > 0 ? routes : [SANDBOX_CRYPTO_PAYMENT_ROUTES[0]];
  }, [activePaymentRoutes, selectedAsset.ticker]);

  const selectedRoute = useMemo(
    () =>
      availableRoutes.find((r) => r.id === selectedRouteId) ??
      availableRoutes[0],
    [availableRoutes, selectedRouteId]
  );

  const selectedWallet = SUPPORTED_WALLETS.find(
    (w) => w.id === selectedWalletId
  );

  const numericUsd = Number(amountUsd);
  const computedCryptoUnitsOnly =
    selectedAsset.demoPriceUsd > 0
      ? (
          (Number.isFinite(numericUsd) && numericUsd > 0
            ? numericUsd
            : selectedRoute.minActivationUsd) / selectedAsset.demoPriceUsd
        ).toFixed(selectedAsset.unitDecimals)
      : "0";
  const displayedCryptoUnitsInput = customCryptoInput ?? computedCryptoUnitsOnly;
  const estimatedCryptoUnits = formatEstimatedCryptoUnits(
    Number.isFinite(numericUsd) && numericUsd > 0
      ? numericUsd
      : selectedRoute.minActivationUsd,
    selectedAsset
  );

  const verificationStatusLabel =
    isSubmitting
      ? "SUBMITTING DEMO REFERENCE..."
      : accountStatus === "ACTIVE" && mode === "portal"
      ? "ACTIVATED (DEMO ACCOUNT)"
      : visibleSubmissions.some((s) => s.status === "ACTIVATED")
      ? "ACTIVATED (DEMO)"
      : visibleSubmissions.some((s) => s.status === "PENDING_MANUAL_REVIEW")
      ? "PENDING MANUAL ADMIN VERIFICATION (DEMO)"
      : "READY FOR DEMO SUBMISSION";

  function handleSelectToken(ticker: CryptoTicker, scrollToPanel = false) {
    setSelectedTicker(ticker);
    const firstRoute = activePaymentRoutes.find(
      (r) => r.tokenSymbol === ticker
    );
    if (firstRoute) {
      setSelectedRouteId(firstRoute.id);
      setAmountUsd(String(firstRoute.minActivationUsd));
      setCustomCryptoInput(null);
      setRateLockSeconds(900);
      const stillCompatible =
        selectedWalletId &&
        SUPPORTED_WALLETS.find(
          (w) => w.id === selectedWalletId
        )?.supportedNetworks.includes(firstRoute.networkId);
      if (!stillCompatible) {
        const compatibleWallet = SUPPORTED_WALLETS.find((w) =>
          w.supportedNetworks.includes(firstRoute.networkId)
        );
        setSelectedWalletId(compatibleWallet?.id ?? "");
      }
    }
    setFeedback(null);
    setRecentConfirmation(null);

    if (scrollToPanel && detailsPanelRef.current) {
      detailsPanelRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }

  function handleSelectRoute(routeId: string) {
    setSelectedRouteId(routeId);
    const route = activePaymentRoutes.find((r) => r.id === routeId);
    if (route) {
      setAmountUsd(String(route.minActivationUsd));
      setCustomCryptoInput(null);
      setRateLockSeconds(900);
      const stillCompatible =
        selectedWalletId &&
        SUPPORTED_WALLETS.find(
          (w) => w.id === selectedWalletId
        )?.supportedNetworks.includes(route.networkId);
      if (!stillCompatible) {
        const compatibleWallet = SUPPORTED_WALLETS.find((w) =>
          w.supportedNetworks.includes(route.networkId)
        );
        setSelectedWalletId(compatibleWallet?.id ?? "");
      }
    }
  }

  function copyAddress(id: string, addr: string) {
    navigator.clipboard?.writeText(addr);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  function fillSampleHash() {
    const suffix = Math.random().toString(16).slice(2, 10);
    setTxHash(
      `demo_tx_${selectedAsset.ticker.toLowerCase()}_${selectedRoute.networkId}_${suffix}`
    );
  }

  async function handleSubmitReference(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setRecentConfirmation(null);

    const trimmedHash = txHash.trim();
    if (trimmedHash.length < 10) {
      setFeedback({
        tone: "danger",
        text: "Enter a simulated transaction hash reference of at least 10 characters (or click 'Generate Demo Hash').",
      });
      return;
    }

    if (!Number.isFinite(numericUsd) || numericUsd < selectedRoute.minActivationUsd) {
      setFeedback({
        tone: "danger",
        text: `Minimum simulated payment for ${selectedAsset.name} (${selectedAsset.ticker}) on ${selectedRoute.network} is $${selectedRoute.minActivationUsd} USD.`,
      });
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 650));

    if (mode === "portal") {
      const res = await submitCryptoPayment({
        routeId: selectedRoute.id,
        walletProviderId: selectedWallet?.id,
        walletProviderName: selectedWallet?.name,
        txHash: trimmedHash,
        amountUsd: numericUsd,
        cryptoUnits: estimatedCryptoUnits,
      });
      setIsSubmitting(false);
      if (!res.ok || !res.data) {
        setFeedback({
          tone: "danger",
          text: res.error ?? "Unable to save crypto activation request.",
        });
        return;
      }
      const saved = res.data.submission;
      const mapped: SimulatedHashSubmission = {
        id: saved.id,
        tokenSymbol: saved.tokenSymbol,
        tokenName: saved.tokenName,
        network: saved.network,
        standard: saved.standard,
        walletId: saved.walletProviderId,
        walletName: saved.walletProviderName,
        txHash: saved.txHash,
        amountUsd: saved.amountUsd,
        cryptoUnits: saved.cryptoUnits,
        status: saved.status,
        submittedAt: saved.submittedAt,
      };
      setRecentConfirmation(mapped);
      setTxHash("");
      setFeedback({
        tone: "success",
        text: `DEMO payment reference persisted to IndexedDB for ${mapped.cryptoUnits} ($${mapped.amountUsd} USD) on ${mapped.network}. Verification Status: Pending Manual Admin Review.`,
      });
      return;
    }

    const entry: SimulatedHashSubmission = {
      id: `demo-pay-${Date.now()}`,
      tokenSymbol: selectedAsset.ticker,
      tokenName: selectedAsset.name,
      network: selectedRoute.network,
      standard: selectedRoute.standard,
      walletId: selectedWallet?.id,
      walletName: selectedWallet?.name,
      txHash: trimmedHash,
      amountUsd: numericUsd,
      cryptoUnits: estimatedCryptoUnits,
      status: "PENDING_MANUAL_REVIEW",
      submittedAt: new Date().toISOString(),
    };

    setIsSubmitting(false);
    setSubmissions((prev) => [entry, ...prev]);
    setRecentConfirmation(entry);
    setTxHash("");
    setFeedback({
      tone: "success",
      text: `DEMO payment reference recorded for ${entry.cryptoUnits} ($${entry.amountUsd} USD) on ${entry.network}. Verification Status: Pending Manual Admin Review.`,
    });
  }

  return (
    <div className="space-y-8">
      {/* DEMO Environment Banner & Status Indicator */}
      <div className="space-y-3">
        <NoticeBanner
          tone="warning"
          title="DEMO ENVIRONMENT — SIMULATED CRYPTO PRICES, QR CODES & SANDBOX ADDRESSES"
          icon={<ShieldAlert className="h-5 w-5 text-amber-700" />}
        >
          All market prices, 24h changes, receiving addresses, sample QR codes, and transaction verification statuses shown here are simulated for client demonstration. Never send real funds to these addresses.
        </NoticeBanner>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e2e8f0] bg-white px-4 py-3 shadow-2xs">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff6ff] border border-[#bfdbfe] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0066ff]">
              DEMO MODE
            </span>
            <span className="font-semibold text-[#425466]">
              Payment Verification Status:
            </span>
          </div>

          <Badge
            variant={
              isSubmitting
                ? "blue"
                : (accountStatus === "ACTIVE" && mode === "portal") ||
                  visibleSubmissions.some((s) => s.status === "ACTIVATED")
                ? "success"
                : visibleSubmissions.length > 0
                ? "warning"
                : "blue"
            }
          >
            {isSubmitting ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : accountStatus === "ACTIVE" && mode === "portal" ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : (
              <Clock className="h-3 w-3" />
            )}
            {verificationStatusLabel}
          </Badge>
        </div>
      </div>

      {/* SECTION A: 20-Cryptocurrency Selection Interface */}
      <div className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-[#0a2540]">
              1. Select Cryptocurrency Payment Method ({activeCryptoAssets.length} Active Assets)
            </h3>
            <p className="text-xs sm:text-sm text-[#64748b]">
              Official logos, simulated USD prices, 24h demo changes, and supported networks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["ALL", `All (${activeCryptoAssets.length})`],
                ["Stablecoin", "Stablecoins"],
                ["Layer 1", "Layer 1"],
                ["DeFi & Ecosystem", "DeFi & Ecosystem"],
              ] as const
            ).map(([cat, label]) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer",
                  categoryFilter === cat
                    ? "bg-[#0a2540] border-[#0a2540] text-white"
                    : "bg-white border-[#e2e8f0] text-[#425466] hover:border-[#cbd5e1]"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#697386]" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search cryptocurrency by name, ticker, or network (e.g. Bitcoin, USDT, SHIB, LINK, DOT, POL)..."
            className="pl-10 bg-white"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {filteredAssets.map((asset) => {
            const isSelected = asset.ticker === selectedAsset.ticker;
            const positive = asset.demoChange24h >= 0;
            const networkSummary = asset.networkIds
              .map((nid) => BLOCKCHAIN_NETWORKS[nid].standard)
              .slice(0, 2)
              .join(" · ");

            return (
              <motion.div
                key={asset.ticker}
                whileHover={{ y: -3, scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                onClick={() => handleSelectToken(asset.ticker, true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectToken(asset.ticker, true);
                  }
                }}
                style={{
                  borderColor: isSelected ? asset.brandColor : undefined,
                  boxShadow: isSelected
                    ? `0 10px 28px -10px ${asset.brandColor}44`
                    : undefined,
                }}
                className={cn(
                  "relative flex flex-col justify-between gap-3 rounded-2xl border bg-white p-4 text-left transition-colors cursor-pointer select-none",
                  isSelected
                    ? "ring-2 ring-offset-1 ring-[#0066ff]/20"
                    : "border-[#e2e8f0] hover:border-[#cbd5e1] shadow-2xs"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId={`crypto-active-accent-${mode}`}
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    style={{ backgroundColor: asset.brandColor }}
                    className="absolute inset-x-4 top-0 h-1 rounded-b-full"
                  />
                )}

                {/* Card Top: Official Logo, Name + Ticker, 24h Demo Change */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <CryptoTokenIcon symbol={asset.ticker} className="h-10 w-10" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#0a2540]">
                        {asset.name}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono text-xs font-bold text-[#0066ff]">
                          {asset.ticker}
                        </span>
                        <span className="rounded bg-[#f1f5f9] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#64748b]">
                          DEMO
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold shrink-0",
                      positive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700"
                    )}
                  >
                    {positive ? (
                      <TrendingUp className="h-3 w-3" />
                    ) : (
                      <TrendingDown className="h-3 w-3" />
                    )}
                    {positive ? "+" : ""}
                    {asset.demoChange24h.toFixed(2)}%
                  </span>
                </div>

                {/* Middle: Simulated Demo Price & Supported Networks */}
                <div className="space-y-2 border-t border-[#f1f5f9] pt-2.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="block text-[10px] text-[#64748b]">Demo Price (24h)</span>
                      <span className="font-mono text-sm font-bold text-[#0a2540] tabular-nums">
                        {formatDemoCryptoPrice(asset.demoPriceUsd)}
                      </span>
                    </div>
                    <MiniSparkline
                      changePct={asset.demoChange24h}
                      ticker={asset.ticker}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center -space-x-1">
                      {asset.networkIds.slice(0, 3).map((nid) => (
                        <span
                          key={nid}
                          title={BLOCKCHAIN_NETWORKS[nid].displayLabel}
                          className="inline-flex rounded-full bg-white p-0.5 ring-1 ring-[#e2e8f0]"
                        >
                          <BlockchainNetworkIcon
                            network={BLOCKCHAIN_NETWORKS[nid].name}
                            className="h-3.5 w-3.5"
                          />
                        </span>
                      ))}
                    </div>
                    <span className="truncate font-mono text-[10px] font-medium text-[#64748b]">
                      {networkSummary}
                      {asset.networkIds.length > 2
                        ? ` +${asset.networkIds.length - 2}`
                        : ""}
                    </span>
                  </div>
                </div>

                {/* Bottom: Select Payment CTA Button */}
                <Button
                  type="button"
                  size="sm"
                  variant={isSelected ? "accent" : "outline"}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectToken(asset.ticker, true);
                  }}
                  className="w-full justify-between text-xs"
                >
                  <span>{isSelected ? "Selected for Payment" : "Select Payment"}</span>
                  {isSelected ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5" />
                  )}
                </Button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* SECTION B: Animated Payment Details Panel */}
      <div ref={detailsPanelRef} className="scroll-mt-24">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedRoute.id}
            initial={{ opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl border border-[#cbd5e1] bg-white p-5 sm:p-7 luxury-shadow space-y-6"
          >
            {/* Panel Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#e2e8f0] pb-5">
              <div className="flex items-center gap-4">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-[#e2e8f0] bg-[#f8fafd] p-2">
                  <CryptoTokenIcon symbol={selectedAsset.ticker} className="h-9 w-9" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xl font-extrabold text-[#0a2540]">
                      {selectedAsset.name}{" "}
                      <span className="font-mono text-[#0066ff]">
                        ({selectedAsset.ticker})
                      </span>
                    </h3>
                    <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-amber-800">
                      DEMO PAYMENT PANEL
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs sm:text-sm text-[#425466]">
                    {selectedAsset.summary} · Demo Rate:{" "}
                    <strong className="font-mono text-[#0a2540]">
                      {formatDemoCryptoPrice(selectedAsset.demoPriceUsd)}
                    </strong>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 font-mono text-[11px] font-bold text-[#0066ff]">
                  <Clock className="h-3.5 w-3.5" />
                  Rate Lock {formatCountdown(rateLockSeconds)} (DEMO)
                </span>
                <NetworkBadge network={selectedRoute.network} />
              </div>
            </div>

            {/* Distinct Network Selector */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0066ff]">
                  Select Blockchain Network Route ({availableRoutes.length}{" "}
                  {availableRoutes.length === 1 ? "Option" : "Separate Networks"})
                </p>
                {availableRoutes.length > 1 && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-amber-800">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    Tokens are isolated per blockchain (e.g., ERC-20 vs TRC-20)
                  </span>
                )}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {availableRoutes.map((route) => {
                  const activeRoute = route.id === selectedRoute.id;
                  const netMeta = BLOCKCHAIN_NETWORKS[route.networkId];
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => handleSelectRoute(route.id)}
                      className={cn(
                        "rounded-xl border p-3 text-left transition-all cursor-pointer space-y-1.5",
                        activeRoute
                          ? "border-[#0066ff] bg-[#eff6ff] ring-2 ring-[#0066ff]/15"
                          : "border-[#e2e8f0] bg-[#f8fafd] hover:border-[#cbd5e1]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <BlockchainNetworkIcon
                            network={route.network}
                            className="h-4.5 w-4.5"
                          />
                          <span className="truncate text-xs font-bold text-[#0a2540]">
                            {route.network}
                          </span>
                        </div>
                        <Badge variant={activeRoute ? "blue" : "neutral"}>
                          {route.standard}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-[#64748b] truncate">
                        {netMeta.confirmationNote}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Payment Details Body: Sample QR Code + Simulated Amount + Address + Submit */}
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              {/* Left: Sample QR Code & Simulated Payment Amount */}
              <div className="lg:col-span-5 rounded-2xl border border-[#e2e8f0] bg-[#f8fafd] p-5 flex flex-col items-center text-center space-y-4">
                <DemoPaymentQrCode
                  ticker={selectedAsset.ticker}
                  network={selectedRoute.network}
                  address={selectedRoute.address}
                  amountUsd={
                    Number.isFinite(numericUsd) && numericUsd > 0
                      ? numericUsd
                      : selectedRoute.minActivationUsd
                  }
                />

                <div className="w-full rounded-xl border border-[#e2e8f0] bg-white p-3.5 space-y-2 text-left">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#64748b]">Simulated Payment Amount</span>
                    <span className="font-mono font-bold text-[#0a2540]">
                      ${Number.isFinite(numericUsd) && numericUsd > 0 ? numericUsd.toFixed(2) : selectedRoute.minActivationUsd.toFixed(2)} USD
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#f1f5f9] pt-2">
                    <span className="text-xs text-[#64748b]">Estimated Crypto Units</span>
                    <span className="font-mono text-sm font-extrabold text-[#0066ff]">
                      ≈ {estimatedCryptoUnits}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-1.5 w-full">
                  {PRESET_USD_AMOUNTS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAmountUsd(String(preset));
                        setCustomCryptoInput(null);
                      }}
                      className={cn(
                        "rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer",
                        Number(amountUsd) === preset
                          ? "bg-[#0a2540] border-[#0a2540] text-white"
                          : "bg-white border-[#e2e8f0] text-[#425466] hover:border-[#94a3b8]"
                      )}
                    >
                      ${preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: DEMO Receiving Address, Instructions & Transaction Reference Form */}
              <div className="lg:col-span-7 space-y-5">
                <div className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafd] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#0a2540]">
                      DEMO Receiving Address ({selectedRoute.network})
                    </span>
                    <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                      SIMULATED ADDRESS — NOT REAL
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 rounded-xl border border-[#cbd5e1] bg-white px-3.5 py-2.5">
                    <code className="font-mono text-xs font-semibold text-[#0066ff] break-all">
                      {selectedRoute.address}
                    </code>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        copyAddress(selectedRoute.id, selectedRoute.address)
                      }
                    >
                      {copiedId === selectedRoute.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedId === selectedRoute.id ? "Copied" : "Copy"}
                    </Button>
                  </div>

                  {selectedRoute.requiresMemoOrTag && selectedRoute.memoNote && (
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                      <Info className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                      {selectedRoute.memoNote}
                    </p>
                  )}
                </div>

                {/* Animated Confirmation / Feedback Banner */}
                <AnimatePresence>
                  {recentConfirmation && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: "spring", stiffness: 320, damping: 24 }}
                      className="rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                          DEMO Reference Submitted Successfully
                        </div>
                        <Badge variant="warning">
                          <Clock className="h-3 w-3" />
                          Pending Review
                        </Badge>
                      </div>
                      <p className="text-xs text-emerald-800">
                        Simulated submission of{" "}
                        <strong className="font-mono">
                          {recentConfirmation.cryptoUnits}
                        </strong>{" "}
                        (${recentConfirmation.amountUsd.toFixed(2)} USD) on{" "}
                        <strong>{recentConfirmation.network}</strong> logged cleanly for manual compliance verification.
                      </p>

                      {/* Animated 3-Step Verification Progress Stepper */}
                      <div className="grid grid-cols-3 gap-2 pt-2">
                        {[
                          { step: "1. Hash Recorded", active: true },
                          { step: "2. Format & Route Match", active: true },
                          { step: "3. Queued for Admin", active: true },
                        ].map((s) => (
                          <div
                            key={s.step}
                            className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-emerald-900"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                            <span className="truncate">{s.step}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {feedback && !recentConfirmation && (
                  <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>
                )}

                <form onSubmit={handleSubmitReference} className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor={`pay-usd-${mode}`}>
                        Amount (USD)
                      </Label>
                      <Input
                        id={`pay-usd-${mode}`}
                        type="number"
                        min="50"
                        step="1"
                        value={amountUsd}
                        onChange={(e) => {
                          setAmountUsd(e.target.value);
                          setCustomCryptoInput(null);
                        }}
                        className="font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor={`pay-units-${mode}`}>
                        Amount ({selectedAsset.ticker})
                      </Label>
                      <Input
                        id={`pay-units-${mode}`}
                        type="number"
                        step="any"
                        min="0"
                        value={displayedCryptoUnitsInput}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setCustomCryptoInput(raw);
                          const parsed = Number(raw);
                          if (Number.isFinite(parsed) && parsed > 0) {
                            setAmountUsd(
                              (parsed * selectedAsset.demoPriceUsd).toFixed(2)
                            );
                          }
                        }}
                        className="font-mono"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor={`pay-wallet-${mode}`}>
                        Wallet App Reference
                      </Label>
                      <div className="flex h-10 items-center gap-2 rounded-lg border border-[#d2dae4] bg-[#f8fafd] px-3 text-xs font-semibold text-[#0a2540]">
                        {selectedWallet ? (
                          <>
                            <WalletBrandIcon
                              walletId={selectedWallet.id}
                              className="h-5 w-5"
                            />
                            <span className="truncate">{selectedWallet.name}</span>
                          </>
                        ) : (
                          <span className="text-[#64748b]">
                            Choose a wallet below
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor={`pay-hash-${mode}`}>
                        Transaction Reference / Hash (DEMO)
                      </Label>
                      <button
                        type="button"
                        onClick={fillSampleHash}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0066ff] hover:underline cursor-pointer"
                      >
                        <Sparkles className="h-3 w-3" />
                        Generate Demo Hash
                      </button>
                    </div>
                    <Input
                      id={`pay-hash-${mode}`}
                      required
                      placeholder={`e.g. demo_tx_${selectedAsset.ticker.toLowerCase()}_${selectedRoute.networkId}_91a20c88e12b`}
                      value={txHash}
                      onChange={(e) => setTxHash(e.target.value)}
                      className="font-mono text-xs"
                    />
                  </div>

                  <Button
                    type="submit"
                    variant="accent"
                    size="lg"
                    disabled={isSubmitting}
                    className="w-full"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Verifying DEMO Reference Format...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" />
                        Submit for Verification (DEMO)
                      </>
                    )}
                  </Button>
                </form>

                {/* Verification Submission Log */}
                {visibleSubmissions.length > 0 && (
                  <div className="space-y-2 border-t border-[#e2e8f0] pt-4">
                    <p className="text-xs font-bold text-[#0a2540]">
                      Simulated Payment Submission Queue ({visibleSubmissions.length})
                    </p>
                    {visibleSubmissions.map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafd] px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <CryptoTokenIcon
                            symbol={item.tokenSymbol}
                            className="h-6 w-6"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#0a2540] flex items-center gap-1.5 flex-wrap">
                              <span>
                                {item.tokenName} ({item.tokenSymbol})
                              </span>
                              <NetworkBadge network={item.network} />
                              {item.walletId && item.walletName && (
                                <span className="inline-flex items-center gap-1 rounded-md border border-[#e2e8f0] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#425466]">
                                  <WalletBrandIcon
                                    walletId={item.walletId}
                                    className="h-3.5 w-3.5"
                                  />
                                  {item.walletName}
                                </span>
                              )}
                            </p>
                            <p className="font-mono text-[11px] text-[#64748b] truncate">
                              {item.cryptoUnits} (${item.amountUsd.toFixed(2)} USD) · Ref:{" "}
                              {item.txHash}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={
                            item.status === "ACTIVATED"
                              ? "success"
                              : item.status === "REJECTED"
                              ? "danger"
                              : "warning"
                          }
                        >
                          {item.status === "ACTIVATED" ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {item.status.replace(/_/g, " ")} (DEMO)
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* SECTION C: Separate Supported-Wallets Section */}
      <div className="rounded-3xl border border-[#e2e8f0] bg-[#f8fafd] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0066ff]">
              Supported Wallets Directory (Separate Section)
            </span>
            <h3 className="mt-0.5 text-lg font-bold text-[#0a2540]">
              8 Recognized Self-Custody, Web3 &amp; Hardware Wallets
            </h3>
            <p className="text-xs text-[#425466]">
              Click any compatible wallet below to tag it on your DEMO payment submission. Green dot indicates native compatibility with{" "}
              <strong>{selectedRoute.network}</strong>.
            </p>
          </div>
          <Badge variant="neutral">8 Official Wallet Brands</Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {SUPPORTED_WALLETS.map((wallet) => {
            const supportsNetwork = wallet.supportedNetworks.includes(
              selectedRoute.networkId
            );
            const isChosen = selectedWalletId === wallet.id;

            return (
              <motion.button
                key={wallet.id}
                type="button"
                whileHover={supportsNetwork ? { y: -2 } : undefined}
                onClick={() =>
                  supportsNetwork &&
                  setSelectedWalletId((prev) =>
                    prev === wallet.id ? "" : wallet.id
                  )
                }
                disabled={!supportsNetwork}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all",
                  supportsNetwork
                    ? isChosen
                      ? "border-[#0066ff] bg-white ring-2 ring-[#0066ff]/15 shadow-xs cursor-pointer"
                      : "border-[#e2e8f0] bg-white hover:border-[#cbd5e1] cursor-pointer"
                    : "border-[#e2e8f0] bg-white/50 opacity-50 cursor-not-allowed"
                )}
              >
                <WalletBrandIcon walletId={wallet.id} className="h-8 w-8" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs sm:text-sm font-bold text-[#0a2540]">
                    {wallet.name}
                  </p>
                  <p className="truncate text-[10px] text-[#64748b]">
                    {wallet.category}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-[10px] font-semibold">
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full shrink-0",
                        supportsNetwork ? "bg-emerald-500" : "bg-slate-400"
                      )}
                    />
                    <span
                      className={
                        supportsNetwork ? "text-emerald-700" : "text-slate-500"
                      }
                    >
                      {supportsNetwork ? "Supports route" : "Other networks"}
                    </span>
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>

        <p className="text-[11px] leading-relaxed text-[#64748b]">
          <strong>Important Non-Affiliation Notice:</strong> MetaMask, Trust Wallet, Binance Wallet, Coinbase Wallet, Phantom, Ledger, Trezor, and Exodus logos are trademarks of their respective owners and are displayed strictly to indicate network format compatibility. Listed wallets are not officially partnered with this platform, and all payment operations remain simulated in DEMO mode.
        </p>
      </div>
    </div>
  );
}
