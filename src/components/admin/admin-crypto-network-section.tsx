"use client";

import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { AdminPortalShell } from "@/components/layout/admin-portal-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { Modal, ModalContent } from "@/components/ui/modal";
import { NoticeBanner } from "@/components/ui/alert";
import {
  BlockchainNetworkIcon,
  CryptoTokenIcon,
  NetworkBadge,
  WalletBrandIcon,
} from "@/components/ui/crypto-icons";
import {
  BLOCKCHAIN_NETWORKS,
  CRYPTO_ASSETS,
  formatDemoCryptoPrice,
  SUPPORTED_WALLETS,
  type CryptoTicker,
  type NetworkId,
} from "@/data/crypto-catalog";
import { useDemoPlatform } from "@/context/prototype-state";

export function AdminCryptocurrenciesSection() {
  const { snapshot, adminToggleCryptoTicker } = useDemoPlatform();
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const disabledSet = new Set(snapshot.disabledTickers ?? []);

  const assets = CRYPTO_ASSETS.filter(
    (a) =>
      !search.trim() ||
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.ticker.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminPortalShell
      title="Cryptocurrency Management"
      subtitle="Enable or pause any of the 20 official cryptocurrencies shown in the User Cryptocurrency Portal and Landing Demo."
    >
      {feedback && <NoticeBanner tone="success">{feedback}</NoticeBanner>}

      <Card>
        <CardHeader className="border-b border-[#e3e8ee] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle>20 Supported Cryptocurrencies (DEMO)</CardTitle>
            <CardDescription>
              Toggling status here updates the user checkout selector immediately.
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter ticker or coin..."
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e3e8ee] bg-[#f6f9fc] text-[11px] font-semibold uppercase tracking-wider text-[#697386]">
              <tr>
                <th className="px-5 py-3">Asset</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3 text-right">Demo Rate</th>
                <th className="px-5 py-3 text-right">24h Demo</th>
                <th className="px-5 py-3">Networks</th>
                <th className="px-5 py-3 text-right">Visibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e8ee]">
              {assets.map((a) => {
                const paused = disabledSet.has(a.ticker);
                return (
                  <tr key={a.ticker} className="hover:bg-[#f6f9fc]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <CryptoTokenIcon symbol={a.ticker} className="h-8 w-8" />
                        <div>
                          <p className="font-bold text-[#0a2540]">{a.name}</p>
                          <p className="font-mono text-xs text-[#0066ff]">{a.ticker}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#425466]">
                      {a.category}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#0a2540]">
                      {formatDemoCryptoPrice(a.demoPriceUsd)}
                    </td>
                    <td
                      className={`px-5 py-3.5 text-right font-mono text-xs font-semibold ${
                        a.demoChange24h >= 0 ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {a.demoChange24h >= 0 ? "+" : ""}
                      {a.demoChange24h.toFixed(2)}%
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {a.networkIds.map((nid) => (
                          <span
                            key={nid}
                            className="inline-flex items-center gap-1 rounded border border-[#e2e8f0] bg-white px-2 py-0.5 text-[10px] font-medium"
                          >
                            <BlockchainNetworkIcon
                              network={BLOCKCHAIN_NETWORKS[nid].name}
                              className="h-3 w-3"
                            />
                            {BLOCKCHAIN_NETWORKS[nid].standard}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        type="button"
                        size="sm"
                        variant={paused ? "accent" : "outline"}
                        onClick={async () => {
                          await adminToggleCryptoTicker(a.ticker);
                          setFeedback(
                            `${a.name} (${a.ticker}) ${
                              paused ? "enabled" : "paused"
                            } in IndexedDB.`
                          );
                        }}
                      >
                        {paused ? "Enable" : "Pause"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AdminPortalShell>
  );
}

export function AdminNetworksSection() {
  const { allPaymentRoutes, adminToggleCryptoRoute, adminAddCryptoRoute } =
    useDemoPlatform();

  const [addOpen, setAddOpen] = useState(false);
  const [tokenSymbol, setTokenSymbol] = useState<CryptoTicker>("USDT");
  const [networkId, setNetworkId] = useState<NetworkId>("arbitrum");
  const [address, setAddress] = useState("0xDEMO_CUSTOM_SANDBOX_ADDRESS_001");
  const [minUsd, setMinUsd] = useState("150");
  const [notice, setNotice] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  return (
    <AdminPortalShell
      title="Supported Networks & Receiving Routes"
      subtitle="Control token-to-blockchain routing (e.g. USDT on ERC-20 vs TRC-20) and inspect wallet compatibility."
    >
      {notice && <NoticeBanner tone={notice.tone}>{notice.text}</NoticeBanner>}

      <div className="space-y-6">
        <Card>
          <CardHeader className="border-b border-[#e3e8ee] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle>
                Blockchain Network Routes ({allPaymentRoutes.length})
              </CardTitle>
              <CardDescription>
                Toggle individual routes or add new sandbox addresses persisted to IndexedDB.
              </CardDescription>
            </div>
            <Button size="sm" variant="accent" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Sandbox Route
            </Button>
          </CardHeader>

          <CardContent className="p-0 divide-y divide-[#e3e8ee]">
            {allPaymentRoutes.map((route) => (
              <div
                key={route.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-[#f8fafd]"
              >
                <div className="flex items-start gap-3">
                  <CryptoTokenIcon symbol={route.tokenSymbol} className="h-9 w-9" />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#0a2540]">
                        {route.tokenName} ({route.tokenSymbol})
                      </span>
                      <NetworkBadge network={route.network} />
                      <Badge variant={route.isActive ? "success" : "neutral"}>
                        {route.isActive ? "Active" : "Paused"}
                      </Badge>
                    </div>
                    <p className="font-mono text-xs text-[#0066ff] break-all">
                      {route.address}
                    </p>
                    <p className="text-xs text-[#64748b]">
                      Min: ${route.minActivationUsd} USD · {route.confirmationTime}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={route.isActive ? "outline" : "accent"}
                  onClick={async () => {
                    await adminToggleCryptoRoute(route.id);
                    setNotice({
                      tone: "success",
                      text: `Updated route status for ${route.label}.`,
                    });
                  }}
                >
                  {route.isActive ? "Pause Route" : "Enable Route"}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-[#e3e8ee]">
            <CardTitle>Supported Wallet Compatibility Directory (8 Brands)</CardTitle>
          </CardHeader>
          <CardContent className="pt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {SUPPORTED_WALLETS.map((w) => (
              <div
                key={w.id}
                className="flex items-center gap-2.5 rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-3"
              >
                <WalletBrandIcon walletId={w.id} className="h-7 w-7" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#0a2540]">{w.name}</p>
                  <p className="truncate text-[10px] text-[#64748b]">
                    {w.supportedNetworks.length} networks
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Modal open={addOpen} onOpenChange={setAddOpen}>
        <ModalContent
          title="Add Sandbox Network Route"
          description="Adds a clearly labelled DEMO receiving route in IndexedDB."
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await adminAddCryptoRoute({
                tokenSymbol,
                networkId,
                address,
                minActivationUsd: Number(minUsd) || 150,
              });
              setAddOpen(false);
              setNotice(
                res.ok
                  ? {
                      tone: "success",
                      text: `Added sandbox route ${tokenSymbol} on ${BLOCKCHAIN_NETWORKS[networkId].displayLabel}.`,
                    }
                  : { tone: "danger", text: res.error ?? "Failed to add route." }
              );
            }}
            className="space-y-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="nr-tok">Cryptocurrency</Label>
                <Select
                  id="nr-tok"
                  value={tokenSymbol}
                  onChange={(e) => setTokenSymbol(e.target.value as CryptoTicker)}
                >
                  {CRYPTO_ASSETS.map((a) => (
                    <option key={a.ticker} value={a.ticker}>
                      {a.name} ({a.ticker})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="nr-net">Blockchain Network</Label>
                <Select
                  id="nr-net"
                  value={networkId}
                  onChange={(e) => setNetworkId(e.target.value as NetworkId)}
                >
                  {Object.values(BLOCKCHAIN_NETWORKS).map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.displayLabel}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="nr-addr">Sandbox Demo Address</Label>
              <Input
                id="nr-addr"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="nr-min">Minimum USD Equivalent</Label>
              <Input
                id="nr-min"
                type="number"
                value={minUsd}
                onChange={(e) => setMinUsd(e.target.value)}
                className="font-mono"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="accent">
                Save Sandbox Route
              </Button>
            </div>
          </form>
        </ModalContent>
      </Modal>
    </AdminPortalShell>
  );
}
