import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { WalletClient } from "@/components/wallet/wallet-client";

export default function WalletPage() {
  return (
    <DemoRouteGuard requiredRole="USER">
      <WalletClient />
    </DemoRouteGuard>
  );
}
