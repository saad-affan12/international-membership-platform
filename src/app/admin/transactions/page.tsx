import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { AdminTransactionsSection } from "@/components/admin/admin-finance-section";

export default function AdminTransactionsPage() {
  return (
    <DemoRouteGuard requiredRole="ADMIN">
      <AdminTransactionsSection />
    </DemoRouteGuard>
  );
}
