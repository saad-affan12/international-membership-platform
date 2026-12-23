"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeftRight,
  BellRing,
  Coins,
  FileCheck2,
  Globe2,
  Home,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Network,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/layout/navbar";
import { openCommandSpotlight } from "@/components/layout/command-spotlight";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DEMO_TIMEZONE_OPTIONS } from "@/data/i18n";
import { useDemoPlatform } from "@/context/prototype-state";
import { cn } from "@/lib/utils";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Admin Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/users", label: "User Management", icon: Users },
  { href: "/admin/kyc", label: "KYC Management", icon: FileCheck2 },
  { href: "/admin/activations", label: "Account Activation", icon: UserCheck },
  { href: "/admin/wallets", label: "Wallet Management", icon: Wallet },
  { href: "/admin/transactions", label: "Transaction Management", icon: ArrowLeftRight },
  { href: "/admin/cryptocurrencies", label: "Cryptocurrency Management", icon: Coins },
  { href: "/admin/networks", label: "Supported Networks", icon: Network },
  { href: "/admin/notifications", label: "Notifications Management", icon: BellRing },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
  { href: "/admin/settings", label: "Platform Settings", icon: Settings },
];

function AdminSidebarInner({
  pathname,
  pendingKycCount,
  pendingActivationCount,
  currentUser,
  loggingOut,
  layoutIdSuffix,
  onNavigate,
  onLogout,
}: {
  pathname: string;
  pendingKycCount: number;
  pendingActivationCount: number;
  currentUser: { fullName: string; email: string } | null;
  loggingOut: boolean;
  layoutIdSuffix: string;
  onNavigate: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between p-4 text-slate-200">
      <div className="space-y-5">
        <div className="flex items-center justify-between px-2 pt-1">
          <BrandMark dark />
          <span className="rounded-md bg-[#0066ff]/20 border border-[#3b82f6]/30 px-2 py-0.5 font-mono text-[10px] font-bold text-[#60a5fa]">
            ADMIN
          </span>
        </div>

        <nav aria-label="Administrator Navigation" className="space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const badgeCount =
              item.href === "/admin/kyc"
                ? pendingKycCount
                : item.href === "/admin/activations"
                ? pendingActivationCount
                : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "relative flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-colors z-0",
                  active
                    ? "text-white font-semibold"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`admin-sidebar-active-${layoutIdSuffix}`}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-[#0066ff] shadow-xs"
                  />
                )}
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span className="rounded-full bg-amber-400/20 border border-amber-300/40 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                    {badgeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/10 pt-4">
        {currentUser && (
          <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs space-y-1">
            <div className="flex items-center justify-between gap-1">
              <span className="font-bold text-white truncate">
                {currentUser.fullName}
              </span>
              <ShieldCheck className="h-4 w-4 text-[#60a5fa] shrink-0" />
            </div>
            <p className="font-mono text-[11px] text-slate-400 truncate">
              {currentUser.email}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <Button
            asChild
            size="sm"
            variant="outline"
            className="border-white/20 bg-white/5 text-white hover:bg-white/15"
          >
            <Link href="/" onClick={onNavigate}>
              <Home className="h-3.5 w-3.5" />
              Home
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="destructive"
            disabled={loggingOut}
            onClick={onLogout}
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? "..." : "Logout"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function AdminPortalShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, snapshot, logoutUser, language, setLanguage, timezone, setTimezone } =
    useDemoPlatform();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const pendingKycCount = snapshot.kycApplications.filter(
    (k) => k.verificationStatus === "PENDING_REVIEW"
  ).length;
  const pendingActivationCount =
    snapshot.users.filter((u) => u.accountStatus === "PENDING_VERIFICATION").length +
    snapshot.cryptoSubmissions.filter((c) => c.status === "PENDING_MANUAL_REVIEW").length;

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
    <div className="flex min-h-screen bg-[#f6f9fc]">
      {/* Desktop Executive Dark Admin Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 bg-[#07192e] border-r border-[#0f2947] sticky top-0 h-screen overflow-y-auto">
        <AdminSidebarInner
          pathname={pathname}
          pendingKycCount={pendingKycCount}
          pendingActivationCount={pendingActivationCount}
          currentUser={currentUser}
          loggingOut={loggingOut}
          layoutIdSuffix="desktop"
          onNavigate={() => setMobileOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white/95 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open Admin Navigation"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white text-[#0a2540] lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={openCommandSpotlight}
                className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-[#e2e8f0] bg-[#f8fafd] px-3 py-1.5 text-xs text-[#64748b] hover:border-[#0066ff] hover:text-[#0a2540] cursor-pointer"
              >
                <Search className="h-3.5 w-3.5 text-[#0066ff]" />
                <span>Admin Spotlight...</span>
                <kbd className="rounded border border-[#e2e8f0] bg-white px-1 font-mono text-[10px]">
                  ⌘K
                </kbd>
              </button>
              <div className="hidden xl:flex items-center gap-2 text-xs">
                <Badge variant="navy">ADMINISTRATOR CONSOLE</Badge>
                <span className="text-[#64748b]">Role-isolated governance suite</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void setLanguage(language === "en" ? "ar" : "en")}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e2e8f0] bg-[#f8fafd] px-2.5 py-1.5 text-xs font-bold text-[#0a2540] hover:border-[#0066ff] cursor-pointer"
              >
                <Languages className="h-3.5 w-3.5 text-[#0066ff]" />
                <span>{language === "en" ? "EN" : "AR"}</span>
              </button>

              <div className="hidden md:flex items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-[#f8fafd] px-2 py-1.5 text-xs">
                <Globe2 className="h-3.5 w-3.5 text-[#0066ff]" />
                <select
                  aria-label="Admin Timezone"
                  value={timezone}
                  onChange={(e) => void setTimezone(e.target.value)}
                  className="bg-transparent font-medium text-[#0a2540] focus:outline-none cursor-pointer"
                >
                  {DEMO_TIMEZONE_OPTIONS.map((tz) => (
                    <option key={tz.id} value={tz.id}>
                      {tz.shortLabel}
                    </option>
                  ))}
                </select>
              </div>

              <span className="hidden lg:inline font-mono text-xs text-[#425466]">
                {currentUser?.email}
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={loggingOut}
                onClick={handleLogout}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Mobile Admin Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              />
              <motion.aside
                initial={{ x: -290 }}
                animate={{ x: 0 }}
                exit={{ x: -290 }}
                transition={{ type: "spring", stiffness: 360, damping: 34 }}
                className="fixed inset-y-0 left-0 z-50 w-72 bg-[#07192e] shadow-2xl lg:hidden overflow-y-auto"
              >
                <button
                  type="button"
                  aria-label="Close Admin Menu"
                  onClick={() => setMobileOpen(false)}
                  className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-300 hover:bg-white/10 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
                <AdminSidebarInner
                  pathname={pathname}
                  pendingKycCount={pendingKycCount}
                  pendingActivationCount={pendingActivationCount}
                  currentUser={currentUser}
                  loggingOut={loggingOut}
                  layoutIdSuffix="mobile"
                  onNavigate={() => setMobileOpen(false)}
                  onLogout={handleLogout}
                />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <motion.main
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#e2e8f0] pb-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#0a2540]">
                {title}
              </h1>
              <p className="text-sm text-[#425466]">{subtitle}</p>
            </div>
            <Badge variant="navy">DEMO ADMIN GOVERNANCE</Badge>
          </div>

          {children}
        </motion.main>
      </div>
    </div>
  );
}
