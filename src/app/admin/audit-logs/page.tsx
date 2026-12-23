import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { AdminAuditLogsSection } from "@/components/admin/admin-ops-section";

export default function AdminAuditLogsPage() {
  return (
    <DemoRouteGuard requiredRole="ADMIN">
      <AdminAuditLogsSection />
    </DemoRouteGuard>
  );
}
