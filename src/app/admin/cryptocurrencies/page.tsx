import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { AdminCryptocurrenciesSection } from "@/components/admin/admin-crypto-network-section";

export default function AdminCryptocurrenciesPage() {
  return (
    <DemoRouteGuard requiredRole="ADMIN">
      <AdminCryptocurrenciesSection />
    </DemoRouteGuard>
  );
}
