"use client";

import React from "react";
import TokenBTC from "@web3icons/react/icons/tokens/TokenBTC";
import TokenETH from "@web3icons/react/icons/tokens/TokenETH";
import TokenUSDT from "@web3icons/react/icons/tokens/TokenUSDT";
import TokenUSDC from "@web3icons/react/icons/tokens/TokenUSDC";
import TokenBNB from "@web3icons/react/icons/tokens/TokenBNB";
import TokenSOL from "@web3icons/react/icons/tokens/TokenSOL";
import TokenXRP from "@web3icons/react/icons/tokens/TokenXRP";
import TokenDOGE from "@web3icons/react/icons/tokens/TokenDOGE";
import TokenTRX from "@web3icons/react/icons/tokens/TokenTRX";
import TokenLTC from "@web3icons/react/icons/tokens/TokenLTC";
import TokenADA from "@web3icons/react/icons/tokens/TokenADA";
import TokenPOL from "@web3icons/react/icons/tokens/TokenPOL";
import TokenAVAX from "@web3icons/react/icons/tokens/TokenAVAX";
import TokenTON from "@web3icons/react/icons/tokens/TokenTON";
import TokenSHIB from "@web3icons/react/icons/tokens/TokenSHIB";
import TokenLINK from "@web3icons/react/icons/tokens/TokenLINK";
import TokenXLM from "@web3icons/react/icons/tokens/TokenXLM";
import TokenDOT from "@web3icons/react/icons/tokens/TokenDOT";
import TokenBCH from "@web3icons/react/icons/tokens/TokenBCH";
import TokenETC from "@web3icons/react/icons/tokens/TokenETC";

import NetworkBitcoin from "@web3icons/react/icons/networks/NetworkBitcoin";
import NetworkEthereum from "@web3icons/react/icons/networks/NetworkEthereum";
import NetworkTron from "@web3icons/react/icons/networks/NetworkTron";
import NetworkBinanceSmartChain from "@web3icons/react/icons/networks/NetworkBinanceSmartChain";
import NetworkSolana from "@web3icons/react/icons/networks/NetworkSolana";
import NetworkPolygon from "@web3icons/react/icons/networks/NetworkPolygon";
import NetworkArbitrumOne from "@web3icons/react/icons/networks/NetworkArbitrumOne";
import NetworkAvalanche from "@web3icons/react/icons/networks/NetworkAvalanche";
import NetworkXrp from "@web3icons/react/icons/networks/NetworkXrp";
import NetworkCardano from "@web3icons/react/icons/networks/NetworkCardano";
import NetworkLitecoin from "@web3icons/react/icons/networks/NetworkLitecoin";
import NetworkDogecoin from "@web3icons/react/icons/networks/NetworkDogecoin";
import NetworkTon from "@web3icons/react/icons/networks/NetworkTon";
import NetworkStellar from "@web3icons/react/icons/networks/NetworkStellar";
import NetworkPolkadot from "@web3icons/react/icons/networks/NetworkPolkadot";
import NetworkBitcoinCash from "@web3icons/react/icons/networks/NetworkBitcoinCash";
import NetworkEthereumClassic from "@web3icons/react/icons/networks/NetworkEthereumClassic";

import WalletMetamask from "@web3icons/react/icons/wallets/WalletMetamask";
import WalletTrust from "@web3icons/react/icons/wallets/WalletTrust";
import WalletLedger from "@web3icons/react/icons/wallets/WalletLedger";
import WalletTrezor from "@web3icons/react/icons/wallets/WalletTrezor";
import WalletCoinbase from "@web3icons/react/icons/wallets/WalletCoinbase";
import WalletPhantom from "@web3icons/react/icons/wallets/WalletPhantom";
import WalletExodus from "@web3icons/react/icons/wallets/WalletExodus";
import ExchangeBinance from "@web3icons/react/icons/exchanges/ExchangeBinance";

import { cn } from "@/lib/utils";

type IconComponent = React.ComponentType<{
  variant?: "mono" | "branded" | "background";
  size?: string | number;
  className?: string;
  "aria-label"?: string;
  "aria-hidden"?: boolean;
}>;

const TOKEN_COMPONENT_MAP: Record<string, IconComponent> = {
  BTC: TokenBTC,
  ETH: TokenETH,
  USDT: TokenUSDT,
  USDC: TokenUSDC,
  BNB: TokenBNB,
  SOL: TokenSOL,
  XRP: TokenXRP,
  DOGE: TokenDOGE,
  TRX: TokenTRX,
  LTC: TokenLTC,
  ADA: TokenADA,
  POL: TokenPOL,
  MATIC: TokenPOL,
  AVAX: TokenAVAX,
  TON: TokenTON,
  SHIB: TokenSHIB,
  LINK: TokenLINK,
  XLM: TokenXLM,
  DOT: TokenDOT,
  BCH: TokenBCH,
  ETC: TokenETC,
};

/**
 * Renders official branded SVG logos for all 20 supported cryptocurrencies
 * sourced from @web3icons/react.
 */
export function CryptoTokenIcon({
  symbol,
  className = "h-8 w-8",
  darkSurface = false,
}: {
  symbol: string;
  className?: string;
  darkSurface?: boolean;
}) {
  const token = symbol.toUpperCase();
  const Icon = TOKEN_COMPONENT_MAP[token];

  if (!Icon) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full bg-[#0a2540] text-white font-mono text-[10px] font-bold",
          className
        )}
        aria-label={token}
      >
        {token.slice(0, 4)}
      </span>
    );
  }

  // XRP's official branded SVG is white (#fff); background variant provides obsidian contrast.
  if (token === "XRP") {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-black/15",
          className
        )}
        aria-label="XRP"
      >
        <Icon variant="background" className="h-full w-full" aria-hidden />
      </span>
    );
  }

  // Stellar's official branded vector uses #000; switch to crisp white mono on dark surfaces.
  if (token === "XLM" && darkSurface) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center text-white",
          className
        )}
        aria-label="XLM"
      >
        <Icon variant="mono" className="h-full w-full" aria-hidden />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        className
      )}
      aria-label={token}
    >
      <Icon variant="branded" className="h-full w-full" aria-hidden />
    </span>
  );
}

function resolveNetworkComponent(network: string): {
  Icon: IconComponent | null;
  isWhiteOnDark: boolean;
  isBlackOnLight: boolean;
} {
  const key = network.toLowerCase();
  if (key.includes("tron") || key.includes("trc-20") || key.includes("trc20")) {
    return { Icon: NetworkTron, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("ethereum classic") || key === "etc") {
    return { Icon: NetworkEthereumClassic, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("ethereum") || key.includes("erc-20") || key.includes("erc20")) {
    return { Icon: NetworkEthereum, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("arbitrum")) {
    return { Icon: NetworkArbitrumOne, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("polygon")) {
    return { Icon: NetworkPolygon, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("bnb") || key.includes("bsc") || key.includes("bep-20") || key.includes("binance")) {
    return { Icon: NetworkBinanceSmartChain, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("solana") || key.includes("spl")) {
    return { Icon: NetworkSolana, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("bitcoin cash") || key === "bch") {
    return { Icon: NetworkBitcoinCash, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("bitcoin") || key === "btc") {
    return { Icon: NetworkBitcoin, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("avalanche") || key.includes("c-chain")) {
    return { Icon: NetworkAvalanche, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("xrp")) {
    return { Icon: NetworkXrp, isWhiteOnDark: true, isBlackOnLight: false };
  }
  if (key.includes("stellar")) {
    return { Icon: NetworkStellar, isWhiteOnDark: false, isBlackOnLight: true };
  }
  if (key.includes("polkadot")) {
    return { Icon: NetworkPolkadot, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("cardano")) {
    return { Icon: NetworkCardano, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("litecoin")) {
    return { Icon: NetworkLitecoin, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("dogecoin")) {
    return { Icon: NetworkDogecoin, isWhiteOnDark: false, isBlackOnLight: false };
  }
  if (key.includes("ton") || key.includes("open network")) {
    return { Icon: NetworkTon, isWhiteOnDark: false, isBlackOnLight: false };
  }
  return { Icon: null, isWhiteOnDark: false, isBlackOnLight: false };
}

/**
 * Renders official branded SVG blockchain network logos sourced from @web3icons/react.
 */
export function BlockchainNetworkIcon({
  network,
  className = "h-4 w-4",
  darkSurface = false,
}: {
  network: string;
  className?: string;
  darkSurface?: boolean;
}) {
  const { Icon, isWhiteOnDark, isBlackOnLight } = resolveNetworkComponent(network);
  if (!Icon) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 font-mono text-[9px] font-bold",
          className
        )}
        aria-hidden="true"
      >
        {network.slice(0, 2).toUpperCase()}
      </span>
    );
  }

  if (isWhiteOnDark) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-black/15",
          className
        )}
        aria-hidden="true"
      >
        <Icon variant="background" className="h-full w-full" aria-hidden />
      </span>
    );
  }

  if (darkSurface && isBlackOnLight) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center text-white",
          className
        )}
        aria-hidden="true"
      >
        <Icon variant="mono" className="h-full w-full" aria-hidden />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        className
      )}
      aria-hidden="true"
    >
      <Icon variant="branded" className="h-full w-full" aria-hidden />
    </span>
  );
}

const NETWORK_PILL_STYLES: Array<{ match: string; style: string }> = [
  { match: "tron", style: "bg-rose-50/90 border-rose-200 text-rose-800" },
  { match: "trc-20", style: "bg-rose-50/90 border-rose-200 text-rose-800" },
  { match: "ethereum classic", style: "bg-emerald-50/90 border-emerald-200 text-emerald-900" },
  { match: "ethereum", style: "bg-indigo-50/90 border-indigo-200 text-indigo-800" },
  { match: "erc-20", style: "bg-indigo-50/90 border-indigo-200 text-indigo-800" },
  { match: "polygon", style: "bg-purple-50/90 border-purple-200 text-purple-800" },
  { match: "arbitrum", style: "bg-sky-50/90 border-sky-200 text-sky-800" },
  { match: "bitcoin cash", style: "bg-emerald-50/90 border-emerald-200 text-emerald-900" },
  { match: "bitcoin", style: "bg-amber-50/90 border-amber-200 text-amber-900" },
  { match: "bnb", style: "bg-yellow-50/90 border-yellow-200 text-yellow-900" },
  { match: "solana", style: "bg-emerald-50/90 border-emerald-200 text-emerald-900" },
  { match: "avalanche", style: "bg-red-50/90 border-red-200 text-red-800" },
  { match: "polkadot", style: "bg-pink-50/90 border-pink-200 text-pink-900" },
  { match: "ton", style: "bg-sky-50/90 border-sky-200 text-sky-900" },
  { match: "cardano", style: "bg-blue-50/90 border-blue-200 text-blue-900" },
];

export function NetworkBadge({ network }: { network: string }) {
  const lower = network.toLowerCase();
  const matched =
    NETWORK_PILL_STYLES.find((entry) => lower.includes(entry.match))?.style ??
    "bg-slate-50 border-slate-200 text-slate-800";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold",
        matched
      )}
    >
      <BlockchainNetworkIcon network={network} className="h-3.5 w-3.5" />
      <span>{network}</span>
    </span>
  );
}

const WALLET_COMPONENT_MAP: Record<string, IconComponent> = {
  metamask: WalletMetamask,
  trust: WalletTrust,
  ledger: WalletLedger,
  trezor: WalletTrezor,
  coinbase: WalletCoinbase,
  phantom: WalletPhantom,
  "binance-web3": ExchangeBinance,
  binance: ExchangeBinance,
  exodus: WalletExodus,
};

/**
 * Renders official wallet brand logos sourced from @web3icons/react.
 */
export function WalletBrandIcon({
  walletId,
  className = "h-7 w-7",
  darkSurface = false,
}: {
  walletId: string;
  className?: string;
  darkSurface?: boolean;
}) {
  const key = walletId.toLowerCase();
  const Icon = WALLET_COMPONENT_MAP[key];

  if (!Icon) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-lg bg-[#0a2540] text-white font-mono text-[10px] font-bold",
          className
        )}
      >
        {walletId.slice(0, 2).toUpperCase()}
      </span>
    );
  }

  const isMonochromeBlackBrand = key === "ledger" || key === "trezor";
  if (darkSurface && isMonochromeBlackBrand) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center text-white",
          className
        )}
        aria-label={walletId}
      >
        <Icon variant="mono" className="h-full w-full" aria-hidden />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        className
      )}
      aria-label={walletId}
    >
      <Icon variant="branded" className="h-full w-full" aria-hidden />
    </span>
  );
}
