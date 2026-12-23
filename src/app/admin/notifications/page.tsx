import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { AdminNotificationsSection } from "@/components/admin/admin-ops-section";

export default function AdminNotificationsPage() {
  return (
    <DemoRouteGuard requiredRole="ADMIN">
      <AdminNotificationsSection />
    </DemoRouteGuard>
  );
}
