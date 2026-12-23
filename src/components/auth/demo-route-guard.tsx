"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { useDemoPlatform } from "@/context/prototype-state";

export function DemoRouteGuard({
  requiredRole = "USER",
  children,
}: {
  requiredRole?: "USER" | "ADMIN";
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { hydrated, currentUser } = useDemoPlatform();

  useEffect(() => {
    if (!hydrated) return;

    if (!currentUser) {
      router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`);
      return;
    }

    if (requiredRole === "ADMIN" && currentUser.role !== "ADMIN") {
      router.replace("/access-denied");
      return;
    }

    if (requiredRole === "USER" && currentUser.role === "ADMIN") {
      router.replace("/admin");
    }
  }, [hydrated, currentUser, requiredRole, router, pathname]);

  if (
    !hydrated ||
    !currentUser ||
    (requiredRole === "ADMIN" && currentUser.role !== "ADMIN") ||
    (requiredRole === "USER" && currentUser.role === "ADMIN")
  ) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f6f9fc] px-4 text-center">
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-8 shadow-sm space-y-3 max-w-sm w-full">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#eff6ff] text-[#0066ff]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#0a2540]">
            <Loader2 className="h-4 w-4 animate-spin text-[#0066ff]" />
            <span>Verifying Role Access...</span>
          </div>
          <p className="text-xs text-[#64748b]">
            Checking local IndexedDB demo session permissions.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
