export type CryptoTicker =
  | "BTC"
  | "ETH"
  | "USDT"
  | "USDC"
  | "BNB"
  | "SOL"
  | "XRP"
  | "DOGE"
  | "TRX"
  | "LTC"
  | "ADA"
  | "POL"
  | "AVAX"
  | "TON"
  | "SHIB"
  | "LINK"
  | "XLM"
  | "DOT"
  | "BCH"
  | "ETC";

export type NetworkId =
  | "bitcoin"
  | "ethereum"
  | "tron"
  | "bsc"
  | "solana"
  | "polygon"
  | "arbitrum"
  | "avalanche"
  | "xrpl"
  | "cardano"
  | "litecoin"
  | "dogecoin"
  | "ton"
  | "stellar"
  | "polkadot"
  | "bch"
  | "etc";

export type WalletProviderId =
  | "metamask"
  | "trust"
  | "binance-web3"
  | "coinbase"
  | "phantom"
  | "ledger"
  | "trezor"
  | "exodus";

export interface CryptoAssetMeta {
  ticker: CryptoTicker;
  name: string;
  category: "Stablecoin" | "Layer 1" | "DeFi & Ecosystem";
  brandColor: string;
  demoPriceUsd: number;
  demoChange24h: number;
  unitDecimals: number;
  summary: string;
  networkIds: NetworkId[];
}

export interface BlockchainNetworkMeta {
  id: NetworkId;
  name: string;
  displayLabel: string;
  standard: string;
  confirmationNote: string;
  addressHint: string;
}

export interface WalletProviderMeta {
  id: WalletProviderId;
  name: string;
  category: "Browser / Mobile" | "Hardware Cold Storage" | "Multi-Chain";
  supportedNetworks: NetworkId[];
}

export interface CryptoPaymentRoute {
  id: string;
  tokenSymbol: CryptoTicker;
  tokenName: string;
  networkId: NetworkId;
  network: string;
  standard: string;
  address: string;
  label: string;
  minActivationUsd: number;
  confirmationTime: string;
  requiresMemoOrTag?: boolean;
  memoNote?: string;
  isActive: boolean;
}

/**
 * 20 supported cryptocurrencies using verified @web3icons/react brand logos.
 * All prices and 24h changes represent simulated DEMO market feed snapshots only.
 */
export const CRYPTO_ASSETS: CryptoAssetMeta[] = [
  {
    ticker: "BTC",
    name: "Bitcoin",
    category: "Layer 1",
    brandColor: "#F7931A",
    demoPriceUsd: 96420.0,
    demoChange24h: 2.84,
    unitDecimals: 6,
    summary: "Bitcoin mainnet settlement route.",
    networkIds: ["bitcoin"],
  },
  {
    ticker: "ETH",
    name: "Ethereum",
    category: "Layer 1",
    brandColor: "#627EEA",
    demoPriceUsd: 3385.5,
    demoChange24h: 1.92,
    unitDecimals: 5,
    summary: "Native Ether settlement across Ethereum Mainnet and Arbitrum One.",
    networkIds: ["ethereum", "arbitrum"],
  },
  {
    ticker: "USDT",
    name: "Tether",
    category: "Stablecoin",
    brandColor: "#009393",
    demoPriceUsd: 1.0,
    demoChange24h: 0.01,
    unitDecimals: 2,
    summary: "USD-pegged stablecoin explicitly separated by TRON, Ethereum & BNB Smart Chain.",
    networkIds: ["tron", "ethereum", "bsc"],
  },
  {
    ticker: "USDC",
    name: "USD Coin",
    category: "Stablecoin",
    brandColor: "#2775CA",
    demoPriceUsd: 1.0,
    demoChange24h: 0.0,
    unitDecimals: 2,
    summary: "Stablecoin separated across Ethereum, Polygon, Solana & Arbitrum.",
    networkIds: ["ethereum", "polygon", "solana", "arbitrum"],
  },
  {
    ticker: "BNB",
    name: "BNB",
    category: "Layer 1",
    brandColor: "#F0B90B",
    demoPriceUsd: 674.2,
    demoChange24h: -0.64,
    unitDecimals: 4,
    summary: "Native BNB Smart Chain settlement.",
    networkIds: ["bsc"],
  },
  {
    ticker: "SOL",
    name: "Solana",
    category: "Layer 1",
    brandColor: "#14F195",
    demoPriceUsd: 192.4,
    demoChange24h: 4.35,
    unitDecimals: 4,
    summary: "High-throughput Solana mainnet settlement.",
    networkIds: ["solana"],
  },
  {
    ticker: "XRP",
    name: "XRP",
    category: "Layer 1",
    brandColor: "#111827",
    demoPriceUsd: 2.28,
    demoChange24h: 3.12,
    unitDecimals: 2,
    summary: "XRP Ledger fast settlement with Destination Tag awareness.",
    networkIds: ["xrpl"],
  },
  {
    ticker: "DOGE",
    name: "Dogecoin",
    category: "Layer 1",
    brandColor: "#C2A633",
    demoPriceUsd: 0.324,
    demoChange24h: -1.45,
    unitDecimals: 2,
    summary: "Dogecoin UTXO mainnet settlement.",
    networkIds: ["dogecoin"],
  },
  {
    ticker: "TRX",
    name: "TRON",
    category: "Layer 1",
    brandColor: "#EB0029",
    demoPriceUsd: 0.258,
    demoChange24h: 1.18,
    unitDecimals: 2,
    summary: "TRON mainnet native TRX route.",
    networkIds: ["tron"],
  },
  {
    ticker: "LTC",
    name: "Litecoin",
    category: "Layer 1",
    brandColor: "#345D9D",
    demoPriceUsd: 106.8,
    demoChange24h: 0.94,
    unitDecimals: 4,
    summary: "Litecoin mainnet settlement route.",
    networkIds: ["litecoin"],
  },
  {
    ticker: "ADA",
    name: "Cardano",
    category: "Layer 1",
    brandColor: "#0033AD",
    demoPriceUsd: 0.942,
    demoChange24h: -0.78,
    unitDecimals: 2,
    summary: "Cardano mainnet settlement route.",
    networkIds: ["cardano"],
  },
  {
    ticker: "POL",
    name: "Polygon",
    category: "Layer 1",
    brandColor: "#8247E5",
    demoPriceUsd: 0.524,
    demoChange24h: 2.05,
    unitDecimals: 2,
    summary: "Polygon Proof-of-Stake ecosystem token (POL).",
    networkIds: ["polygon"],
  },
  {
    ticker: "AVAX",
    name: "Avalanche",
    category: "Layer 1",
    brandColor: "#E84142",
    demoPriceUsd: 39.15,
    demoChange24h: 3.44,
    unitDecimals: 3,
    summary: "Avalanche C-Chain EVM settlement.",
    networkIds: ["avalanche"],
  },
  {
    ticker: "TON",
    name: "Toncoin",
    category: "Layer 1",
    brandColor: "#0098EA",
    demoPriceUsd: 5.62,
    demoChange24h: 1.67,
    unitDecimals: 2,
    summary: "The Open Network (TON) mainnet route.",
    networkIds: ["ton"],
  },
  {
    ticker: "SHIB",
    name: "Shiba Inu",
    category: "DeFi & Ecosystem",
    brandColor: "#FFA409",
    demoPriceUsd: 0.0000228,
    demoChange24h: -2.14,
    unitDecimals: 0,
    summary: "Shiba Inu ERC-20 token routed strictly over Ethereum.",
    networkIds: ["ethereum"],
  },
  {
    ticker: "LINK",
    name: "Chainlink",
    category: "DeFi & Ecosystem",
    brandColor: "#2E61DE",
    demoPriceUsd: 23.4,
    demoChange24h: 5.18,
    unitDecimals: 3,
    summary: "Chainlink oracle token separated across Ethereum, Polygon & Arbitrum.",
    networkIds: ["ethereum", "polygon", "arbitrum"],
  },
  {
    ticker: "XLM",
    name: "Stellar",
    category: "Layer 1",
    brandColor: "#0F172A",
    demoPriceUsd: 0.368,
    demoChange24h: 2.31,
    unitDecimals: 2,
    summary: "Stellar Lumens payment network with Memo tag awareness.",
    networkIds: ["stellar"],
  },
  {
    ticker: "DOT",
    name: "Polkadot",
    category: "Layer 1",
    brandColor: "#E6007A",
    demoPriceUsd: 7.45,
    demoChange24h: -0.49,
    unitDecimals: 3,
    summary: "Polkadot Relay Chain native settlement.",
    networkIds: ["polkadot"],
  },
  {
    ticker: "BCH",
    name: "Bitcoin Cash",
    category: "Layer 1",
    brandColor: "#0AC18E",
    demoPriceUsd: 462.1,
    demoChange24h: 1.12,
    unitDecimals: 4,
    summary: "Bitcoin Cash peer-to-peer UTXO settlement.",
    networkIds: ["bch"],
  },
  {
    ticker: "ETC",
    name: "Ethereum Classic",
    category: "Layer 1",
    brandColor: "#01C853",
    demoPriceUsd: 28.65,
    demoChange24h: 0.63,
    unitDecimals: 3,
    summary: "Ethereum Classic EVM mainnet settlement.",
    networkIds: ["etc"],
  },
];

export function formatDemoCryptoPrice(priceUsd: number): string {
  if (priceUsd < 0.001) {
    return `$${priceUsd.toFixed(7)}`;
  }
  if (priceUsd < 1) {
    return `$${priceUsd.toFixed(3)}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(priceUsd);
}

export function formatEstimatedCryptoUnits(
  amountUsd: number,
  asset: CryptoAssetMeta
): string {
  if (!Number.isFinite(amountUsd) || amountUsd <= 0 || asset.demoPriceUsd <= 0) {
    return `0 ${asset.ticker}`;
  }
  const units = amountUsd / asset.demoPriceUsd;
  if (asset.unitDecimals === 0) {
    return `${Math.round(units).toLocaleString("en-US")} ${asset.ticker}`;
  }
  return `${units.toFixed(asset.unitDecimals)} ${asset.ticker}`;
}

export const BLOCKCHAIN_NETWORKS: Record<NetworkId, BlockchainNetworkMeta> = {
  bitcoin: {
    id: "bitcoin",
    name: "Bitcoin",
    displayLabel: "Bitcoin",
    standard: "Native UTXO",
    confirmationNote: "2–3 blocks (~20–30 min)",
    addressHint: "Bech32 (bc1...) sandbox format",
  },
  ethereum: {
    id: "ethereum",
    name: "Ethereum",
    displayLabel: "Ethereum (ERC-20)",
    standard: "ERC-20",
    confirmationNote: "12 blocks (~3 min)",
    addressHint: "0x EVM hexadecimal format",
  },
  tron: {
    id: "tron",
    name: "TRON",
    displayLabel: "TRON (TRC-20)",
    standard: "TRC-20",
    confirmationNote: "19 blocks (~1 min)",
    addressHint: "T-prefixed Base58 format",
  },
  bsc: {
    id: "bsc",
    name: "BNB Smart Chain",
    displayLabel: "BNB Smart Chain (BEP-20)",
    standard: "BEP-20",
    confirmationNote: "15 blocks (~45 sec)",
    addressHint: "0x EVM hexadecimal format",
  },
  solana: {
    id: "solana",
    name: "Solana",
    displayLabel: "Solana (SPL)",
    standard: "SPL",
    confirmationNote: "Finalized slot (~15 sec)",
    addressHint: "Base58 Solana key format",
  },
  polygon: {
    id: "polygon",
    name: "Polygon",
    displayLabel: "Polygon PoS",
    standard: "Polygon POS",
    confirmationNote: "64 blocks (~2 min)",
    addressHint: "0x EVM hexadecimal format",
  },
  arbitrum: {
    id: "arbitrum",
    name: "Arbitrum One",
    displayLabel: "Arbitrum One",
    standard: "Arbitrum L2",
    confirmationNote: "Instant L2 (~10 sec)",
    addressHint: "0x EVM hexadecimal format",
  },
  avalanche: {
    id: "avalanche",
    name: "Avalanche C-Chain",
    displayLabel: "Avalanche C-Chain",
    standard: "ARC-20",
    confirmationNote: "Snowman (~5 sec)",
    addressHint: "0x C-Chain EVM format",
  },
  xrpl: {
    id: "xrpl",
    name: "XRP Ledger",
    displayLabel: "XRP Ledger",
    standard: "XRPL Native",
    confirmationNote: "1 ledger (~4 sec)",
    addressHint: "r-prefixed XRPL + Destination Tag",
  },
  cardano: {
    id: "cardano",
    name: "Cardano",
    displayLabel: "Cardano",
    standard: "Cardano Native",
    confirmationNote: "15 blocks (~5 min)",
    addressHint: "addr1 Bech32 format",
  },
  litecoin: {
    id: "litecoin",
    name: "Litecoin",
    displayLabel: "Litecoin",
    standard: "Native UTXO",
    confirmationNote: "6 blocks (~15 min)",
    addressHint: "ltc1 Bech32 format",
  },
  dogecoin: {
    id: "dogecoin",
    name: "Dogecoin",
    displayLabel: "Dogecoin",
    standard: "Native UTXO",
    confirmationNote: "6 blocks (~6 min)",
    addressHint: "D-prefixed Dogecoin format",
  },
  ton: {
    id: "ton",
    name: "The Open Network",
    displayLabel: "The Open Network (TON)",
    standard: "TON Mainnet",
    confirmationNote: "~5 sec finality",
    addressHint: "UQ/EQ format + Memo",
  },
  stellar: {
    id: "stellar",
    name: "Stellar",
    displayLabel: "Stellar Network",
    standard: "Stellar Native",
    confirmationNote: "1 ledger (~5 sec)",
    addressHint: "G-prefixed address + Memo",
  },
  polkadot: {
    id: "polkadot",
    name: "Polkadot",
    displayLabel: "Polkadot Relay Chain",
    standard: "DOT Native",
    confirmationNote: "Finalized (~12 sec)",
    addressHint: "SS58 Polkadot format",
  },
  bch: {
    id: "bch",
    name: "Bitcoin Cash",
    displayLabel: "Bitcoin Cash",
    standard: "CashAddr UTXO",
    confirmationNote: "4 blocks (~40 min)",
    addressHint: "bitcoincash: CashAddr format",
  },
  etc: {
    id: "etc",
    name: "Ethereum Classic",
    displayLabel: "Ethereum Classic",
    standard: "ETC Mainnet",
    confirmationNote: "20 blocks (~5 min)",
    addressHint: "0x ETC hexadecimal format",
  },
};

/**
 * 8 supported wallet brands shown in a separate compatibility section.
 * Non-affiliated compatibility display only.
 */
export const SUPPORTED_WALLETS: WalletProviderMeta[] = [
  {
    id: "metamask",
    name: "MetaMask",
    category: "Browser / Mobile",
    supportedNetworks: ["ethereum", "polygon", "arbitrum", "bsc", "avalanche", "etc"],
  },
  {
    id: "trust",
    name: "Trust Wallet",
    category: "Multi-Chain",
    supportedNetworks: [
      "bitcoin",
      "ethereum",
      "tron",
      "bsc",
      "solana",
      "polygon",
      "arbitrum",
      "avalanche",
      "xrpl",
      "cardano",
      "litecoin",
      "dogecoin",
      "ton",
      "stellar",
      "polkadot",
      "bch",
      "etc",
    ],
  },
  {
    id: "binance-web3",
    name: "Binance Wallet",
    category: "Multi-Chain",
    supportedNetworks: [
      "bsc",
      "ethereum",
      "tron",
      "polygon",
      "arbitrum",
      "solana",
      "avalanche",
      "bitcoin",
      "ton",
      "bch",
      "etc",
    ],
  },
  {
    id: "coinbase",
    name: "Coinbase Wallet",
    category: "Browser / Mobile",
    supportedNetworks: [
      "bitcoin",
      "ethereum",
      "polygon",
      "arbitrum",
      "bsc",
      "avalanche",
      "solana",
      "dogecoin",
      "litecoin",
      "bch",
      "etc",
    ],
  },
  {
    id: "phantom",
    name: "Phantom",
    category: "Browser / Mobile",
    supportedNetworks: ["solana", "ethereum", "polygon", "bitcoin"],
  },
  {
    id: "ledger",
    name: "Ledger",
    category: "Hardware Cold Storage",
    supportedNetworks: [
      "bitcoin",
      "ethereum",
      "tron",
      "bsc",
      "solana",
      "polygon",
      "arbitrum",
      "avalanche",
      "xrpl",
      "cardano",
      "litecoin",
      "dogecoin",
      "ton",
      "stellar",
      "polkadot",
      "bch",
      "etc",
    ],
  },
  {
    id: "trezor",
    name: "Trezor",
    category: "Hardware Cold Storage",
    supportedNetworks: [
      "bitcoin",
      "ethereum",
      "bsc",
      "polygon",
      "arbitrum",
      "avalanche",
      "cardano",
      "litecoin",
      "dogecoin",
      "solana",
      "stellar",
      "bch",
      "etc",
    ],
  },
  {
    id: "exodus",
    name: "Exodus",
    category: "Multi-Chain",
    supportedNetworks: [
      "bitcoin",
      "ethereum",
      "tron",
      "bsc",
      "solana",
      "polygon",
      "arbitrum",
      "avalanche",
      "xrpl",
      "cardano",
      "litecoin",
      "dogecoin",
      "stellar",
      "polkadot",
      "bch",
      "etc",
    ],
  },
];

/**
 * Simulated sandbox receiving routes separating tokens from blockchain networks
 * across all 20 cryptocurrencies. Placeholder DEMO strings only.
 */
export const SANDBOX_CRYPTO_PAYMENT_ROUTES: CryptoPaymentRoute[] = [
  {
    id: "route-usdt-trc20",
    tokenSymbol: "USDT",
    tokenName: "Tether",
    networkId: "tron",
    network: "TRON (TRC-20)",
    standard: "TRC-20",
    address: "TDEMO9x8K2pSandboxAddressTRONTRC20DoNotSendReal01",
    label: "Tether (USDT) · TRON Network (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~1 min (19 TRON blocks)",
    isActive: true,
  },
  {
    id: "route-usdt-erc20",
    tokenSymbol: "USDT",
    tokenName: "Tether",
    networkId: "ethereum",
    network: "Ethereum (ERC-20)",
    standard: "ERC-20",
    address: "0xDEMO000000000000000000000SandboxUSDT_ERC20_02",
    label: "Tether (USDT) · Ethereum Network (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~3 min (12 Ethereum blocks)",
    isActive: true,
  },
  {
    id: "route-usdt-bsc",
    tokenSymbol: "USDT",
    tokenName: "Tether",
    networkId: "bsc",
    network: "BNB Smart Chain (BEP-20)",
    standard: "BEP-20",
    address: "0xDEMO000000000000000000000SandboxUSDT_BEP20_03",
    label: "Tether (USDT) · BNB Smart Chain (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~45 sec (15 BSC blocks)",
    isActive: true,
  },
  {
    id: "route-usdc-erc20",
    tokenSymbol: "USDC",
    tokenName: "USD Coin",
    networkId: "ethereum",
    network: "Ethereum (ERC-20)",
    standard: "ERC-20",
    address: "0xDEMO000000000000000000000SandboxUSDC_ERC20_04",
    label: "USD Coin (USDC) · Ethereum Network (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~3 min (12 Ethereum blocks)",
    isActive: true,
  },
  {
    id: "route-usdc-polygon",
    tokenSymbol: "USDC",
    tokenName: "USD Coin",
    networkId: "polygon",
    network: "Polygon PoS",
    standard: "Polygon POS",
    address: "0xDEMO00000000000000000000SandboxUSDC_Polygon_05",
    label: "USD Coin (USDC) · Polygon Network (DEMO)",
    minActivationUsd: 100,
    confirmationTime: "~2 min (Polygon finality)",
    isActive: true,
  },
  {
    id: "route-usdc-solana",
    tokenSymbol: "USDC",
    tokenName: "USD Coin",
    networkId: "solana",
    network: "Solana (SPL)",
    standard: "SPL",
    address: "DemoSoLaNaPubKeyUSDCActivationSandboxRoute00006",
    label: "USD Coin (USDC) · Solana Network (DEMO)",
    minActivationUsd: 100,
    confirmationTime: "~15 sec (Finalized slot)",
    isActive: true,
  },
  {
    id: "route-usdc-arbitrum",
    tokenSymbol: "USDC",
    tokenName: "USD Coin",
    networkId: "arbitrum",
    network: "Arbitrum One",
    standard: "Arbitrum L2",
    address: "0xDEMO00000000000000000000SandboxUSDC_Arbitrum07",
    label: "USD Coin (USDC) · Arbitrum One (DEMO)",
    minActivationUsd: 100,
    confirmationTime: "~10 sec (Arbitrum L2)",
    isActive: true,
  },
  {
    id: "route-btc-native",
    tokenSymbol: "BTC",
    tokenName: "Bitcoin",
    networkId: "bitcoin",
    network: "Bitcoin",
    standard: "Native UTXO",
    address: "bc1qdemo000000sandboxbitcoinactivationaddress08",
    label: "Bitcoin (BTC) · Bitcoin Mainnet (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~20–30 min (2–3 blocks)",
    isActive: true,
  },
  {
    id: "route-eth-mainnet",
    tokenSymbol: "ETH",
    tokenName: "Ethereum",
    networkId: "ethereum",
    network: "Ethereum (ERC-20)",
    standard: "Native Mainnet",
    address: "0xDEMO00000000000000000000000SandboxETHMainnet09",
    label: "Ethereum (ETH) · Ethereum Mainnet (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~3 min (12 Ethereum blocks)",
    isActive: true,
  },
  {
    id: "route-eth-arbitrum",
    tokenSymbol: "ETH",
    tokenName: "Ethereum",
    networkId: "arbitrum",
    network: "Arbitrum One",
    standard: "Arbitrum L2",
    address: "0xDEMO000000000000000000000SandboxETH_Arbitrum10",
    label: "Ethereum (ETH) · Arbitrum One (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~10 sec (Arbitrum L2)",
    isActive: true,
  },
  {
    id: "route-bnb-bsc",
    tokenSymbol: "BNB",
    tokenName: "BNB",
    networkId: "bsc",
    network: "BNB Smart Chain (BEP-20)",
    standard: "BEP-20 Native",
    address: "0xDEMO000000000000000000000000SandboxBNB_BSC_11",
    label: "BNB (BNB) · BNB Smart Chain (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~45 sec",
    isActive: true,
  },
  {
    id: "route-sol-mainnet",
    tokenSymbol: "SOL",
    tokenName: "Solana",
    networkId: "solana",
    network: "Solana (SPL)",
    standard: "Solana Native",
    address: "DemoSoLaNaMainnetNativeSOLActivationSandbox12",
    label: "Solana (SOL) · Solana Mainnet (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~15 sec",
    isActive: true,
  },
  {
    id: "route-xrp-xrpl",
    tokenSymbol: "XRP",
    tokenName: "XRP",
    networkId: "xrpl",
    network: "XRP Ledger",
    standard: "XRPL Native",
    address: "rDemoXRPLedgerSandboxAddressNoRealFunds13",
    label: "XRP (XRP) · XRP Ledger (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~4 sec (Destination Tag: DEMO-90210)",
    requiresMemoOrTag: true,
    memoNote: "Include simulated Destination Tag DEMO-90210 for XRPL demo routing.",
    isActive: true,
  },
  {
    id: "route-doge-mainnet",
    tokenSymbol: "DOGE",
    tokenName: "Dogecoin",
    networkId: "dogecoin",
    network: "Dogecoin",
    standard: "Native UTXO",
    address: "DDemoDogecoinSandboxActivationAddress0000014",
    label: "Dogecoin (DOGE) · Dogecoin Mainnet (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~6 min",
    isActive: true,
  },
  {
    id: "route-trx-tron",
    tokenSymbol: "TRX",
    tokenName: "TRON",
    networkId: "tron",
    network: "TRON (TRC-20)",
    standard: "TRON Native",
    address: "TDEMO9x8K2pSandboxNativeTRXAddressDoNotSend15",
    label: "TRON (TRX) · TRON Mainnet (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~1 min",
    isActive: true,
  },
  {
    id: "route-ltc-mainnet",
    tokenSymbol: "LTC",
    tokenName: "Litecoin",
    networkId: "litecoin",
    network: "Litecoin",
    standard: "Native UTXO",
    address: "ltc1qdemo000000sandboxlitecoinactivationaddr16",
    label: "Litecoin (LTC) · Litecoin Mainnet (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~15 min",
    isActive: true,
  },
  {
    id: "route-ada-cardano",
    tokenSymbol: "ADA",
    tokenName: "Cardano",
    networkId: "cardano",
    network: "Cardano",
    standard: "Cardano Native",
    address: "addr1qxdemo0000sandboxcardanoactivationaddr17",
    label: "Cardano (ADA) · Cardano Mainnet (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~5 min",
    isActive: true,
  },
  {
    id: "route-pol-polygon",
    tokenSymbol: "POL",
    tokenName: "Polygon",
    networkId: "polygon",
    network: "Polygon PoS",
    standard: "Polygon Native",
    address: "0xDEMO00000000000000000000SandboxPOL_Polygon_18",
    label: "Polygon (POL) · Polygon Network (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~2 min",
    isActive: true,
  },
  {
    id: "route-avax-cchain",
    tokenSymbol: "AVAX",
    tokenName: "Avalanche",
    networkId: "avalanche",
    network: "Avalanche C-Chain",
    standard: "C-Chain Native",
    address: "0xDEMO00000000000000000000SandboxAVAX_CChain_19",
    label: "Avalanche (AVAX) · Avalanche C-Chain (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~5 sec",
    isActive: true,
  },
  {
    id: "route-ton-mainnet",
    tokenSymbol: "TON",
    tokenName: "Toncoin",
    networkId: "ton",
    network: "The Open Network (TON)",
    standard: "TON Mainnet",
    confirmationTime: "~5 sec (Comment/Memo: DEMO-TON-01)",
    address: "UQDemoTONSandboxActivationAddressDoNotSendReal20",
    label: "Toncoin (TON) · The Open Network (DEMO)",
    minActivationUsd: 250,
    requiresMemoOrTag: true,
    memoNote: "Include simulated memo DEMO-TON-01 when testing TON demo routes.",
    isActive: true,
  },
  {
    id: "route-shib-erc20",
    tokenSymbol: "SHIB",
    tokenName: "Shiba Inu",
    networkId: "ethereum",
    network: "Ethereum (ERC-20)",
    standard: "ERC-20",
    address: "0xDEMO000000000000000000000SandboxSHIB_ERC20_21",
    label: "Shiba Inu (SHIB) · Ethereum Network (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~3 min (12 Ethereum blocks)",
    isActive: true,
  },
  {
    id: "route-link-erc20",
    tokenSymbol: "LINK",
    tokenName: "Chainlink",
    networkId: "ethereum",
    network: "Ethereum (ERC-20)",
    standard: "ERC-20",
    address: "0xDEMO000000000000000000000SandboxLINK_ERC20_22",
    label: "Chainlink (LINK) · Ethereum Network (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~3 min (12 Ethereum blocks)",
    isActive: true,
  },
  {
    id: "route-link-polygon",
    tokenSymbol: "LINK",
    tokenName: "Chainlink",
    networkId: "polygon",
    network: "Polygon PoS",
    standard: "Polygon POS",
    address: "0xDEMO00000000000000000000SandboxLINK_Polygon_23",
    label: "Chainlink (LINK) · Polygon Network (DEMO)",
    minActivationUsd: 100,
    confirmationTime: "~2 min",
    isActive: true,
  },
  {
    id: "route-link-arbitrum",
    tokenSymbol: "LINK",
    tokenName: "Chainlink",
    networkId: "arbitrum",
    network: "Arbitrum One",
    standard: "Arbitrum L2",
    address: "0xDEMO00000000000000000000SandboxLINK_Arbitrum24",
    label: "Chainlink (LINK) · Arbitrum One (DEMO)",
    minActivationUsd: 100,
    confirmationTime: "~10 sec (Arbitrum L2)",
    isActive: true,
  },
  {
    id: "route-xlm-stellar",
    tokenSymbol: "XLM",
    tokenName: "Stellar",
    networkId: "stellar",
    network: "Stellar Network",
    standard: "Stellar Native",
    address: "GDEMOSTELLARSANDBOXACTIVATIONADDRESS0000000025",
    label: "Stellar (XLM) · Stellar Mainnet (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~5 sec (Memo: DEMO-XLM-01)",
    requiresMemoOrTag: true,
    memoNote: "Include simulated Stellar Memo DEMO-XLM-01.",
    isActive: true,
  },
  {
    id: "route-dot-polkadot",
    tokenSymbol: "DOT",
    tokenName: "Polkadot",
    networkId: "polkadot",
    network: "Polkadot Relay Chain",
    standard: "DOT Native",
    address: "1DemoPolkadotRelayChainSandboxAddress0000000026",
    label: "Polkadot (DOT) · Polkadot Relay Chain (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~12 sec",
    isActive: true,
  },
  {
    id: "route-bch-mainnet",
    tokenSymbol: "BCH",
    tokenName: "Bitcoin Cash",
    networkId: "bch",
    network: "Bitcoin Cash",
    standard: "CashAddr UTXO",
    address: "bitcoincash:qpdemo000000sandboxbchactivationaddr27",
    label: "Bitcoin Cash (BCH) · Bitcoin Cash Mainnet (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~40 min (4 blocks)",
    isActive: true,
  },
  {
    id: "route-etc-mainnet",
    tokenSymbol: "ETC",
    tokenName: "Ethereum Classic",
    networkId: "etc",
    network: "Ethereum Classic",
    standard: "ETC Mainnet",
    address: "0xDEMO000000000000000000000000SandboxETCMainnet28",
    label: "Ethereum Classic (ETC) · Ethereum Classic Mainnet (DEMO)",
    minActivationUsd: 250,
    confirmationTime: "~5 min (20 blocks)",
    isActive: true,
  },
];
