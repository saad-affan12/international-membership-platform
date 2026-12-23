"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  Coins,
  FileCheck2,
  History,
  Home,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Send,
  UserCircle2,
  Wallet,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/layout/navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CurrencyFlagIcon } from "@/components/ui/flag-icons";
import { DISPLAY_CURRENCY_LIST, type DisplayCurrency } from "@/data/currencies";
import { useDemoPlatform } from "@/context/prototype-state";
import { cn } from "@/lib/utils";

const USER_NAV_ITEMS = [
  { href: "/dashboard", label: "User Dashboard", icon: LayoutDashboard },
  { href: "/wallet", label: "My Wallet", icon: Wallet },
  { href: "/send", label: "Send Money", icon: Send },
  { href: "/transactions", label: "Transaction History", icon: History },
  { href: "/crypto", label: "Cryptocurrency", icon: Coins },
  { href: "/kyc", label: "Account Verification (KYC)", icon: FileCheck2 },
  { href: "/profile", label: "My Profile", icon: UserCircle2 },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/support", label: "Help & Support", icon: LifeBuoy },
];

function UserNavContent({
  pathname,
  unreadNotificationCount,
  currentUser,
  currentWallet,
  loggingOut,
  layoutIdSuffix,
  onNavigate,
  onLogout,
}: {
  pathname: string;
  unreadNotificationCount: number;
  currentUser: { fullName: string } | null;
  currentWallet: { walletNumber: string } | null;
  loggingOut: boolean;
  layoutIdSuffix: string;
  onNavigate: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="px-2 pt-1">
          <BrandMark />
        </div>

        <nav aria-label="User Navigation" className="space-y-1">
          {USER_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const showUnread =
              item.href === "/notifications" && unreadNotificationCount > 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "relative flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors z-0",
                  active
                    ? "text-white font-semibold"
                    : "text-[#425466] hover:bg-[#f1f5f9] hover:text-[#0a2540]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`user-sidebar-active-${layoutIdSuffix}`}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-[#0066ff] shadow-xs"
                  />
                )}
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {showUnread && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 font-mono text-[10px] font-bold",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#eff6ff] text-[#0066ff]"
                    )}
                  >
                    {unreadNotificationCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[#e2e8f0] pt-4">
        {currentUser && (
          <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-3 text-xs space-y-1">
            <div className="flex items-center justify-between gap-1">
              <span className="font-bold text-[#0a2540] truncate">
                {currentUser.fullName}
              </span>
              <Badge variant="blue">MEMBER</Badge>
            </div>
            <p className="font-mono text-[11px] text-[#64748b] truncate">
              {currentWallet?.walletNumber ?? "WLT-USD"}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href="/" onClick={onNavigate}>
              <Home className="h-3.5 w-3.5" />
              Home
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={loggingOut}
            onClick={onLogout}
            className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            {loggingOut ? "..." : "Logout"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function UserPortalShell({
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
  const {
    displayCurrency,
    setDisplayCurrency,
    currentUser,
    currentWallet,
    unreadNotificationCount,
    snapshot,
    logoutUser,
  } = useDemoPlatform();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutUser();
      router.push("/login");
    } finally {
      setLoggingOut(false);
    }
  }

  const maintenanceNotice = snapshot.platformSettings.maintenanceNotice?.trim();

  return (
    <div className="flex min-h-screen bg-[#f6f9fc]">
      {/* Desktop User Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 border-r border-[#e2e8f0] bg-white sticky top-0 h-screen overflow-y-auto">
        <UserNavContent
          pathname={pathname}
          unreadNotificationCount={unreadNotificationCount}
          currentUser={currentUser}
          currentWallet={currentWallet}
          loggingOut={loggingOut}
          layoutIdSuffix="desktop"
          onNavigate={() => setMobileOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Customer Utility Header */}
        <header className="sticky top-0 z-30 border-b border-[#e2e8f0] bg-white/90 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open User Navigation"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e2e8f0] bg-white text-[#0a2540] lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="hidden sm:flex items-center gap-2 text-xs text-[#64748b]">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                <span>Customer Portal · Local Demo Persistence Active</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2 rounded-lg border border-[#e2e8f0] bg-[#f8fafd] px-2.5 py-1.5 text-xs">
                <CurrencyFlagIcon
                  currency={displayCurrency}
                  className="h-3.5 w-4.5"
                />
                <span className="hidden sm:inline text-[#64748b]">Display:</span>
                <select
                  aria-label="Display currency"
                  value={displayCurrency}
                  onChange={(e) =>
                    setDisplayCurrency(e.target.value as DisplayCurrency)
                  }
                  className="bg-transparent font-bold text-[#0a2540] focus:outline-none cursor-pointer"
                >
                  {DISPLAY_CURRENCY_LIST.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={loggingOut}
                onClick={handleLogout}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-40 bg-black/40 lg:hidden"
              />
              <motion.aside
                initial={{ x: -290 }}
                animate={{ x: 0 }}
                exit={{ x: -290 }}
                transition={{ type: "spring", stiffness: 360, damping: 34 }}
                className="fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-2xl lg:hidden overflow-y-auto"
              >
                <button
                  type="button"
                  aria-label="Close Menu"
                  onClick={() => setMobileOpen(false)}
                  className="absolute right-3 top-4 rounded-lg p-1.5 text-[#64748b] hover:bg-[#f1f5f9] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
                <UserNavContent
                  pathname={pathname}
                  unreadNotificationCount={unreadNotificationCount}
                  currentUser={currentUser}
                  currentWallet={currentWallet}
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
          {maintenanceNotice && (
            <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-2.5 text-xs font-medium text-[#0a2540]">
              <strong>Platform Notice:</strong> {maintenanceNotice}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#e2e8f0] pb-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-[#0a2540]">
                {title}
              </h1>
              <p className="text-sm text-[#425466]">{subtitle}</p>
            </div>
            <Badge variant="blue">USER DEMO PORTAL</Badge>
          </div>

          {children}
        </motion.main>
      </div>
    </div>
  );
}
