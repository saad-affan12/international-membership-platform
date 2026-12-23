"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Languages, LogOut, Menu, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VaultBrandMark, VaultShieldGlyph } from "@/components/ui/custom-icons";
import { openCommandSpotlight } from "@/components/layout/command-spotlight";
import { useDemoPlatform } from "@/context/prototype-state";
import { cn } from "@/lib/utils";

const LOGGED_IN_ADMIN_NAV = [
  { href: "/", label: "Home" },
  { href: "/admin", label: "Admin Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/kyc", label: "KYC Queue" },
  { href: "/admin/settings", label: "Settings" },
];

export function BrandMark({ dark = false }: { dark?: boolean }) {
  const { i18n } = useDemoPlatform();
  return (
    <Link href="/" className="inline-flex items-center gap-3 group">
      <div className="relative flex h-9.5 w-9.5 items-center justify-center rounded-xl bg-gradient-to-br from-[#0066ff] to-[#0044b3] text-white shadow-sm shadow-[#0066ff]/30 transition-transform duration-200 group-hover:scale-105">
        <VaultBrandMark className="h-5 w-5" />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "text-[16px] font-bold tracking-[-0.02em]",
            dark ? "text-white" : "text-[#0a2540]"
          )}
        >
          Vaultline
        </span>
        <span
          className={cn(
            "mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]",
            dark ? "text-slate-400" : "text-[#64748b]"
          )}
        >
          {i18n.brandSubtitle}
        </span>
      </div>
    </Link>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { hydrated, currentUser, logoutUser, language, setLanguage, i18n } =
    useDemoPlatform();
  const [open, setOpen] = useState(false);

  const visitorNav = [
    { href: "/", label: i18n.navHome },
    { href: "/#crypto-payment-demo", label: i18n.navCryptoDemo },
    { href: "/support", label: i18n.navSupport },
  ];

  const userNav = [
    { href: "/", label: i18n.navHome },
    { href: "/dashboard", label: i18n.navUserDashboard },
    { href: "/wallet", label: i18n.navMyWallet },
    { href: "/crypto", label: i18n.navCrypto },
    { href: "/kyc", label: i18n.navKyc },
  ];

  const navItems = !hydrated || !currentUser
    ? visitorNav
    : currentUser.role === "ADMIN"
    ? LOGGED_IN_ADMIN_NAV
    : userNav;

  async function handleLogout() {
    await logoutUser();
    setOpen(false);
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#e2e8f0]/90 bg-white/85 backdrop-blur-xl">
      <div className="bg-[#07192e] px-4 py-1.5 text-[11px] text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#3b82f6] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#3b82f6]" />
            </span>
            <VaultShieldGlyph className="h-3.5 w-3.5 text-[#60a5fa]" />
            <span>{i18n.demoBannerText}</span>
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void setLanguage(language === "en" ? "ar" : "en")}
              className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-white/20 cursor-pointer"
            >
              <Languages className="h-3 w-3 text-[#60a5fa]" />
              {language === "en" ? "العربية (RTL)" : "English (LTR)"}
            </button>
            <Link
              href="/support"
              className="font-semibold text-[#60a5fa] hover:text-white transition-colors"
            >
              {i18n.navSupport} →
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-9">
          <BrandMark />
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : !item.href.includes("#") && pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                    active ? "text-[#0066ff] font-semibold" : "text-[#425466] hover:text-[#0a2540]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-[#eff6ff] border border-[#dbeafe]"
                    />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={openCommandSpotlight}
            title="Quick Spotlight & FX Calculator (Ctrl+K)"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-[#f8fafd] px-2.5 py-1.5 text-xs font-medium text-[#425466] hover:border-[#0066ff] hover:text-[#0a2540] cursor-pointer"
          >
            <Search className="h-3.5 w-3.5 text-[#0066ff]" />
            <span className="hidden lg:inline">Quick Jump</span>
            <kbd className="hidden xl:inline rounded bg-white border border-[#e2e8f0] px-1 font-mono text-[10px]">
              ⌘K
            </kbd>
          </button>

          {hydrated && currentUser ? (
            <>
              <div className="flex items-center gap-2 rounded-lg border border-[#e2e8f0] bg-[#f8fafd] px-2.5 py-1 text-xs">
                <Badge variant={currentUser.role === "ADMIN" ? "navy" : "blue"}>
                  {currentUser.role}
                </Badge>
                <span className="max-w-[140px] truncate font-medium text-[#0a2540]">
                  {currentUser.fullName}
                </span>
              </div>
              <Button asChild variant="accent" size="sm">
                <Link href={currentUser.role === "ADMIN" ? "/admin" : "/dashboard"}>
                  {currentUser.role === "ADMIN" ? "Admin Console" : "User Dashboard"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-3.5 w-3.5" />
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild variant="accent" size="sm" className="px-4">
                <Link href="/register">
                  Open Account
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((p) => !p)}
          aria-label="Toggle Menu"
          className="inline-flex h-9.5 w-9.5 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white text-[#0a2540] md:hidden cursor-pointer"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[#e2e8f0] bg-white md:hidden"
          >
            <div className="px-4 py-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block rounded-lg px-3.5 py-2.5 text-sm font-medium",
                    pathname === item.href
                      ? "bg-[#eff6ff] text-[#0066ff] font-semibold"
                      : "text-[#425466] hover:bg-[#f6f9fc]"
                  )}
                >
                  {item.label}
                </Link>
              ))}
              {hydrated && currentUser ? (
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#e2e8f0]">
                  <Button asChild variant="accent">
                    <Link
                      href={currentUser.role === "ADMIN" ? "/admin" : "/dashboard"}
                      onClick={() => setOpen(false)}
                    >
                      Portal
                    </Link>
                  </Button>
                  <Button type="button" variant="outline" onClick={handleLogout}>
                    Logout
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#e2e8f0]">
                  <Button asChild variant="outline">
                    <Link href="/login" onClick={() => setOpen(false)}>
                      Sign in
                    </Link>
                  </Button>
                  <Button asChild variant="accent">
                    <Link href="/register" onClick={() => setOpen(false)}>
                      Open Account
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
