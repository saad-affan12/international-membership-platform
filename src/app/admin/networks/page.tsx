import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { AdminNetworksSection } from "@/components/admin/admin-crypto-network-section";

export default function AdminNetworksPage() {
  return (
    <DemoRouteGuard requiredRole="ADMIN">
      <AdminNetworksSection />
    </DemoRouteGuard>
  );
}
