import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { KycClient } from "@/components/kyc/kyc-client";

export default function KycAndActivationPage() {
  return (
    <DemoRouteGuard requiredRole="USER">
      <KycClient />
    </DemoRouteGuard>
  );
}
