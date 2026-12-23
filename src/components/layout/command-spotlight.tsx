"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Coins,
  Globe2,
  Languages,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useDemoPlatform } from "@/context/prototype-state";
import {
  convertUsdToDisplay,
  DISPLAY_CURRENCY_LIST,
  formatMoney,
} from "@/data/currencies";
import { DEMO_TIMEZONE_OPTIONS } from "@/data/i18n";

interface SpotlightAction {
  id: string;
  label: string;
  hint: string;
  href?: string;
  onRun?: () => void;
}

export function openCommandSpotlight() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("vaultline:open-spotlight"));
  }
}

export function CommandSpotlight() {
  const router = useRouter();
  const { currentUser, language, setLanguage, timezone, setTimezone } =
    useDemoPlatform();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    }
    function handleCustomOpen() {
      setOpen(true);
    }
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("vaultline:open-spotlight", handleCustomOpen);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("vaultline:open-spotlight", handleCustomOpen);
    };
  }, []);

  const roleActions: SpotlightAction[] = useMemo(() => {
    const commonPrefs: SpotlightAction[] = [
      {
        id: "toggle-lang",
        label:
          language === "en"
            ? "Switch Interface to العربية (Arabic RTL)"
            : "Switch Interface to English (LTR)",
        hint: "International i18n",
        onRun: () => {
          void setLanguage(language === "en" ? "ar" : "en");
        },
      },
      {
        id: "cycle-tz",
        label: `Cycle Timezone (Current: ${
          DEMO_TIMEZONE_OPTIONS.find((t) => t.id === timezone)?.shortLabel ??
          timezone
        })`,
        hint: "Timestamp Format",
        onRun: () => {
          const idx = DEMO_TIMEZONE_OPTIONS.findIndex((t) => t.id === timezone);
          const next =
            DEMO_TIMEZONE_OPTIONS[(idx + 1) % DEMO_TIMEZONE_OPTIONS.length];
          void setTimezone(next.id);
        },
      },
    ];

    if (currentUser?.role === "ADMIN") {
      return [
        { id: "adm-ov", label: "Admin Overview", hint: "/admin", href: "/admin" },
        { id: "adm-usr", label: "User Management", hint: "/admin/users", href: "/admin/users" },
        { id: "adm-kyc", label: "KYC Management", hint: "/admin/kyc", href: "/admin/kyc" },
        { id: "adm-act", label: "Account Activation & Crypto Hashes", hint: "/admin/activations", href: "/admin/activations" },
        { id: "adm-wlt", label: "Wallet Management", hint: "/admin/wallets", href: "/admin/wallets" },
        { id: "adm-txn", label: "Transaction Management", hint: "/admin/transactions", href: "/admin/transactions" },
        { id: "adm-crx", label: "Cryptocurrency Management", hint: "/admin/cryptocurrencies", href: "/admin/cryptocurrencies" },
        { id: "adm-net", label: "Supported Networks", hint: "/admin/networks", href: "/admin/networks" },
        { id: "adm-ntf", label: "Notifications & Support Tickets", hint: "/admin/notifications", href: "/admin/notifications" },
        { id: "adm-aud", label: "Audit Logs", hint: "/admin/audit-logs", href: "/admin/audit-logs" },
        { id: "adm-set", label: "Platform Settings & Demo Reset", hint: "/admin/settings", href: "/admin/settings" },
        ...commonPrefs,
      ];
    }

    if (currentUser?.role === "USER") {
      return [
        { id: "usr-db", label: "User Dashboard", hint: "/dashboard", href: "/dashboard" },
        { id: "usr-wlt", label: "My USD Wallet & Virtual Card", hint: "/wallet", href: "/wallet" },
        { id: "usr-snd", label: "Send Money (Internal Transfer)", hint: "/send", href: "/send" },
        { id: "usr-txn", label: "Transaction History & PDF Statement", hint: "/transactions", href: "/transactions" },
        { id: "usr-crx", label: "Cryptocurrency (20 Assets & QR)", hint: "/crypto", href: "/crypto" },
        { id: "usr-kyc", label: "Account Verification (KYC)", hint: "/kyc", href: "/kyc" },
        { id: "usr-prf", label: "My Profile & Security", hint: "/profile", href: "/profile" },
        { id: "usr-ntf", label: "Notifications", hint: "/notifications", href: "/notifications" },
        { id: "usr-sup", label: "Help & Support", hint: "/support", href: "/support" },
        ...commonPrefs,
      ];
    }

    return [
      { id: "pub-home", label: "Home Showcase & Corridor Map", hint: "/", href: "/" },
      { id: "pub-log", label: "Sign In (Demo Accounts)", hint: "/login", href: "/login" },
      { id: "pub-reg", label: "Open Demo Account", hint: "/register", href: "/register" },
      { id: "pub-sup", label: "Help & Support", hint: "/support", href: "/support" },
      ...commonPrefs,
    ];
  }, [currentUser, language, setLanguage, timezone, setTimezone]);

  const trimmed = query.trim();
  const numericProbe = Number(trimmed.replace(/[^0-9.]/g, ""));
  const showFxPreview =
    trimmed.length > 0 &&
    /[0-9]/.test(trimmed) &&
    Number.isFinite(numericProbe) &&
    numericProbe > 0;

  const filteredActions = useMemo(() => {
    const q = trimmed.toLowerCase();
    if (!q || showFxPreview) return roleActions;
    return roleActions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
    );
  }, [roleActions, trimmed, showFxPreview]);

  function handleExecute(item: SpotlightAction) {
    setOpen(false);
    setQuery("");
    if (item.onRun) {
      item.onRun();
    } else if (item.href) {
      router.push(item.href);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#07192e]/50 px-4 pt-16 sm:pt-24 backdrop-blur-xs"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -8 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[#cbd5e1] bg-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[#e2e8f0] px-4 py-3.5">
              <Search className="h-4.5 w-4.5 text-[#0066ff] shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, switch EN/AR, or enter a USD amount (e.g. 5000)..."
                className="w-full bg-transparent text-sm text-[#0a2540] placeholder:text-[#94a3b8] focus:outline-none"
              />
              <button
                type="button"
                aria-label="Close spotlight"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {showFxPreview && (
              <div className="border-b border-[#e2e8f0] bg-[#eff6ff] p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-bold text-[#0066ff]">
                    <Coins className="h-3.5 w-3.5" />
                    Instant Demo FX Preview for {formatMoney(numericProbe, "USD")}
                  </span>
                  <Badge variant="blue">DISPLAY ONLY</Badge>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {DISPLAY_CURRENCY_LIST.filter((c) => !c.isPrimaryAccounting).map(
                    (c) => (
                      <div
                        key={c.code}
                        className="rounded-lg border border-[#bfdbfe] bg-white px-2.5 py-1.5 text-center"
                      >
                        <p className="text-[10px] font-bold text-[#64748b]">
                          {c.code}
                        </p>
                        <p className="font-mono text-xs font-bold text-[#0a2540] truncate">
                          {formatMoney(
                            convertUsdToDisplay(numericProbe, c.code),
                            c.code
                          )}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
              {filteredActions.length === 0 ? (
                <p className="px-3 py-6 text-center text-xs text-[#64748b]">
                  No matching commands or routes.
                </p>
              ) : (
                filteredActions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleExecute(item)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-[#f6f9fc] cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 font-semibold text-[#0a2540]">
                      {item.id === "toggle-lang" ? (
                        <Languages className="h-4 w-4 text-[#0066ff]" />
                      ) : item.id === "cycle-tz" ? (
                        <Globe2 className="h-4 w-4 text-[#0066ff]" />
                      ) : (
                        <Sparkles className="h-4 w-4 text-[#0066ff]" />
                      )}
                      {item.label}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#64748b]">
                      {item.hint}
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </button>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[#f1f5f9] bg-[#f8fafd] px-4 py-2 text-[10px] text-[#64748b]">
              <span>
                Role Scope:{" "}
                <strong className="text-[#0a2540]">
                  {currentUser?.role ?? "GUEST"}
                </strong>
              </span>
              <span>ESC to close · Ctrl/Cmd + K anytime</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
