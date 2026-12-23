import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { AdminWalletsSection } from "@/components/admin/admin-finance-section";

export default function AdminWalletsPage() {
  return (
    <DemoRouteGuard requiredRole="ADMIN">
      <AdminWalletsSection />
    </DemoRouteGuard>
  );
}
