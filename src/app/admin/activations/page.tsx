import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { AdminActivationsSection } from "@/components/admin/admin-compliance-section";

export default function AdminActivationsPage() {
  return (
    <DemoRouteGuard requiredRole="ADMIN">
      <AdminActivationsSection />
    </DemoRouteGuard>
  );
}
