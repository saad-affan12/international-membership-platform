"use client";

import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { UserPortalShell } from "@/components/layout/user-portal-shell";
import { CryptoPaymentInterface } from "@/components/crypto/crypto-payment-interface";
import { useDemoPlatform } from "@/context/prototype-state";

function CryptoPortalContent() {
  const { currentUser } = useDemoPlatform();
  if (!currentUser) return null;

  return (
    <UserPortalShell
      title="Cryptocurrency Payments & Activation (Demo)"
      subtitle="Browse 20 official cryptocurrencies, simulated prices, network routes, sample QR codes, and supported wallet compatibility."
    >
      <CryptoPaymentInterface
        mode="portal"
        accountStatus={currentUser.accountStatus}
      />
    </UserPortalShell>
  );
}

export default function CryptocurrencyPage() {
  return (
    <DemoRouteGuard requiredRole="USER">
      <CryptoPortalContent />
    </DemoRouteGuard>
  );
}
