import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { AdminDashboardClient } from "@/components/admin/admin-dashboard-client";

export default function AdminDashboardPage() {
  return (
    <DemoRouteGuard requiredRole="ADMIN">
      <AdminDashboardClient />
    </DemoRouteGuard>
  );
}
