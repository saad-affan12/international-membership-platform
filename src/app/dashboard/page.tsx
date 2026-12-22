import { Suspense } from "react";
import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { UserDashboardClient } from "@/components/dashboard/user-dashboard-client";

export default function UserDashboardPage() {
  return (
    <DemoRouteGuard requiredRole="USER">
      <Suspense fallback={<div className="p-8 text-sm text-[#64748b]">Loading dashboard...</div>}>
        <UserDashboardClient />
      </Suspense>
    </DemoRouteGuard>
  );
}
