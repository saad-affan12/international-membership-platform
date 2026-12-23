import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { AdminKycSection } from "@/components/admin/admin-compliance-section";

export default function AdminKycPage() {
  return (
    <DemoRouteGuard requiredRole="ADMIN">
      <AdminKycSection />
    </DemoRouteGuard>
  );
}
