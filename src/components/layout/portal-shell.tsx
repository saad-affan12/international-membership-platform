"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeftRight,
  Home,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CurrencyFlagIcon } from "@/components/ui/flag-icons";
import { DISPLAY_CURRENCY_LIST, type DisplayCurrency } from "@/data/currencies";
import { useDemoPlatform } from "@/context/prototype-state";
import { cn } from "@/lib/utils";

export interface PortalAuthUser {
  id: string;
  fullName: string;
  email: string;
  role: "USER" | "ADMIN";
  walletNumber?: string;
}

export function PortalLayout({
  title,
  subtitle,
  authUser,
  children,
}: {
  title: string;
  subtitle: string;
  authUser?: PortalAuthUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    displayCurrency,
    setDisplayCurrency,
    currentUser,
    currentWallet,
    logoutUser,
  } = useDemoPlatform();
  const [loggingOut, setLoggingOut] = useState(false);

  const effectiveUser = authUser ?? (currentUser
    ? {
        id: currentUser.id,
        fullName: currentUser.fullName,
        email: currentUser.email,
        role: currentUser.role,
        walletNumber: currentWallet?.walletNumber,
      }
    : undefined);

  const isAdmin = effectiveUser?.role === "ADMIN";
  const tabs = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/wallet", label: "USD Wallet", icon: ArrowLeftRight },
    { href: "/kyc", label: "KYC & Crypto", icon: UserCheck },
    ...(isAdmin
      ? [{ href: "/admin", label: "Admin Console", icon: ShieldCheck }]
      : []),
  ];

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutUser();
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f9fc]">
      <Navbar />

      <div className="border-b border-[#e2e8f0] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = pathname.startsWith(tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    "relative inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors z-0",
                    active ? "text-white font-semibold" : "text-[#425466] hover:text-[#0a2540]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="portal-active-tab"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-[#0a2540] shadow-xs"
                    />
                  )}
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </Link>
              );
            })}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#64748b] hover:text-[#0a2540]"
            >
              <Home className="h-3.5 w-3.5" />
              Landing
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-lg border border-[#e2e8f0] bg-[#f6f9fc] px-3 py-1.5 text-xs">
              <CurrencyFlagIcon currency={displayCurrency} className="h-3.5 w-4.5" />
              <span className="text-[#64748b]">Display:</span>
              <select
                aria-label="Display currency equivalent"
                value={displayCurrency}
                onChange={(e) => setDisplayCurrency(e.target.value as DisplayCurrency)}
                className="bg-transparent font-bold text-[#0a2540] focus:outline-none cursor-pointer"
              >
                {DISPLAY_CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} {c.isPrimaryAccounting ? "(Base)" : ""}
                  </option>
                ))}
              </select>
            </div>

            {effectiveUser && (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-3 py-1.5 text-xs">
                  <Badge variant={effectiveUser.role === "ADMIN" ? "navy" : "blue"}>
                    DEMO {effectiveUser.role}
                  </Badge>
                  <span className="font-mono text-[#0a2540] font-semibold">
                    {effectiveUser.email}
                  </span>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={loggingOut}
                  onClick={handleLogout}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {loggingOut ? "Signing out..." : "Logout"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      <motion.main
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#e2e8f0] pb-5">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#0a2540]">
              {title}
            </h1>
            <p className="text-sm text-[#425466]">{subtitle}</p>
          </div>
          <span className="inline-flex items-center self-start sm:self-auto rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-3 py-1 font-mono text-[11px] font-semibold text-[#0066ff]">
            STAGE 2 · ZERO-CONFIG INDEXEDDB DEMO
          </span>
        </div>
        {children}
      </motion.main>

      <Footer />
    </div>
  );
}
