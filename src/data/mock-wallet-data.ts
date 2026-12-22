import {
  SANDBOX_CRYPTO_PAYMENT_ROUTES,
  type CryptoTicker,
} from "@/data/crypto-catalog";

export type AccountStatus = "active" | "pending_verification" | "suspended";
export type KycStatus = "not_submitted" | "pending_review" | "approved" | "rejected";
export type ActivationStatus = "inactive" | "pending_manual_review" | "activated" | "rejected";

export interface DemoUserRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  countryName: string;
  walletId: string;
  usdBalance: number;
  accountStatus: AccountStatus;
  kycStatus: KycStatus;
  activationStatus: ActivationStatus;
  kycRejectionReason?: string;
  joinedAt: string;
}

export interface WalletTransaction {
  id: string;
  referenceId: string;
  idempotencyKey: string;
  direction: "credit" | "debit";
  category: "internal_transfer" | "crypto_activation_fee" | "admin_adjustment" | "settlement";
  counterpartyName: string;
  counterpartyWalletId: string;
  amountUsd: number;
  balanceAfterUsd: number;
  note: string;
  status: "settled" | "pending";
  createdAt: string;
}

export interface CryptoReceivingAddress {
  id: string;
  tokenSymbol: CryptoTicker | string;
  tokenName?: string;
  network: string;
  standard?: string;
  address: string;
  label: string;
  minActivationUsd: number;
  isActive: boolean;
}

export interface KycSubmission {
  id: string;
  userId: string;
  userName: string;
  email: string;
  countryName: string;
  documentType: "Passport" | "Emirates ID" | "National ID";
  documentNumberMasked: string;
  idFileName: string;
  proofOfAddressFileName: string;
  status: KycStatus;
  rejectionReason?: string;
  submittedAt: string;
}

export interface CryptoActivationRequest {
  id: string;
  userId: string;
  userName: string;
  walletId: string;
  tokenSymbol: string;
  network: string;
  txHash: string;
  amountUsd: number;
  status: ActivationStatus;
  submittedAt: string;
  reviewerNote?: string;
}

export interface WalletNotification {
  id: string;
  title: string;
  body: string;
  channel: "in_app" | "email_mock" | "sms_mock" | "whatsapp_mock";
  isRead: boolean;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  actorRole: "user" | "admin" | "system";
  action: string;
  target: string;
  details: string;
  timestamp: string;
}

export const INITIAL_USERS: DemoUserRecord[] = [
  {
    id: "usr-001",
    fullName: "Layla Al-Maktoum",
    email: "layla.almaktoum@demo-uae.com",
    phone: "+971 50 482 1930",
    countryCode: "AE",
    countryName: "United Arab Emirates",
    walletId: "WLT-USD-884210",
    usdBalance: 14850.0,
    accountStatus: "active",
    kycStatus: "approved",
    activationStatus: "activated",
    joinedAt: "2026-08-14T09:15:00Z",
  },
  {
    id: "usr-002",
    fullName: "Omar Al-Qahtani",
    email: "omar.qahtani@riyadh-holdings.sa",
    phone: "+966 55 219 8840",
    countryCode: "SA",
    countryName: "Saudi Arabia",
    walletId: "WLT-USD-741022",
    usdBalance: 8420.5,
    accountStatus: "active",
    kycStatus: "approved",
    activationStatus: "activated",
    joinedAt: "2026-09-03T11:30:00Z",
  },
  {
    id: "usr-003",
    fullName: "Aarav Mehta",
    email: "aarav.mehta@mumbai-exports.in",
    phone: "+91 98 201 44910",
    countryCode: "IN",
    countryName: "India",
    walletId: "WLT-USD-639104",
    usdBalance: 3250.0,
    accountStatus: "pending_verification",
    kycStatus: "pending_review",
    activationStatus: "pending_manual_review",
    joinedAt: "2026-12-19T07:45:00Z",
  },
  {
    id: "usr-004",
    fullName: "Zainab Malik",
    email: "zainab.malik@karachi-tech.pk",
    phone: "+92 300 812 9941",
    countryCode: "PK",
    countryName: "Pakistan",
    walletId: "WLT-USD-552819",
    usdBalance: 1120.0,
    accountStatus: "pending_verification",
    kycStatus: "approved",
    activationStatus: "pending_manual_review",
    joinedAt: "2026-12-20T14:20:00Z",
  },
  {
    id: "usr-005",
    fullName: "Khalid Al-Thani",
    email: "khalid@doha-capital.qa",
    phone: "+974 5512 4409",
    countryCode: "QA",
    countryName: "Qatar",
    walletId: "WLT-USD-910443",
    usdBalance: 22400.0,
    accountStatus: "active",
    kycStatus: "approved",
    activationStatus: "activated",
    joinedAt: "2026-07-22T10:00:00Z",
  },
  {
    id: "usr-006",
    fullName: "Daniel Mercer",
    email: "d.mercer@thames-advisory.co.uk",
    phone: "+44 20 7946 0921",
    countryCode: "GB",
    countryName: "United Kingdom",
    walletId: "WLT-USD-418902",
    usdBalance: 450.0,
    accountStatus: "suspended",
    kycStatus: "rejected",
    activationStatus: "inactive",
    kycRejectionReason: "Proof of address utility bill older than 90 days.",
    joinedAt: "2026-11-12T16:10:00Z",
  },
];

export const INITIAL_TRANSACTIONS: WalletTransaction[] = [
  {
    id: "txn-101",
    referenceId: "LED-2026-994102",
    idempotencyKey: "idem-994102",
    direction: "credit",
    category: "settlement",
    counterpartyName: "DIFC Treasury Clearing (Demo)",
    counterpartyWalletId: "WLT-SYS-TREASURY",
    amountUsd: 10000.0,
    balanceAfterUsd: 14850.0,
    note: "Simulated corporate treasury top-up",
    status: "settled",
    createdAt: "2026-12-21T11:20:00Z",
  },
  {
    id: "txn-102",
    referenceId: "LED-2026-993814",
    idempotencyKey: "idem-993814",
    direction: "debit",
    category: "internal_transfer",
    counterpartyName: "Omar Al-Qahtani",
    counterpartyWalletId: "WLT-USD-741022",
    amountUsd: 1250.0,
    balanceAfterUsd: 4850.0,
    note: "Cross-border supplier invoice #INV-409",
    status: "settled",
    createdAt: "2026-12-18T15:40:00Z",
  },
  {
    id: "txn-103",
    referenceId: "LED-2026-992105",
    idempotencyKey: "idem-992105",
    direction: "credit",
    category: "internal_transfer",
    counterpartyName: "Khalid Al-Thani",
    counterpartyWalletId: "WLT-USD-910443",
    amountUsd: 3500.0,
    balanceAfterUsd: 6100.0,
    note: "Advisory retainer settlement",
    status: "settled",
    createdAt: "2026-12-14T09:05:00Z",
  },
  {
    id: "txn-104",
    referenceId: "LED-2026-988412",
    idempotencyKey: "idem-988412",
    direction: "debit",
    category: "crypto_activation_fee",
    counterpartyName: "Vaultline Activation Ledger (Demo)",
    counterpartyWalletId: "WLT-SYS-ACTIVATION",
    amountUsd: 250.0,
    balanceAfterUsd: 2600.0,
    note: "Initial account activation fee (simulated)",
    status: "settled",
    createdAt: "2026-12-01T08:30:00Z",
  },
];

export const INITIAL_CRYPTO_ADDRESSES: CryptoReceivingAddress[] =
  SANDBOX_CRYPTO_PAYMENT_ROUTES.map((route) => ({
    id: route.id,
    tokenSymbol: route.tokenSymbol,
    tokenName: route.tokenName,
    network: route.network,
    standard: route.standard,
    address: route.address,
    label: route.label,
    minActivationUsd: route.minActivationUsd,
    isActive: route.isActive,
  }));

export const INITIAL_KYC_SUBMISSIONS: KycSubmission[] = [
  {
    id: "kyc-003",
    userId: "usr-003",
    userName: "Aarav Mehta",
    email: "aarav.mehta@mumbai-exports.in",
    countryName: "India",
    documentType: "Passport",
    documentNumberMasked: "Z48****92",
    idFileName: "aarav-passport-encrypted-preview.pdf",
    proofOfAddressFileName: "hdfc-statement-dec2026.pdf",
    status: "pending_review",
    submittedAt: "2026-12-19T08:10:00Z",
  },
  {
    id: "kyc-001",
    userId: "usr-001",
    userName: "Layla Al-Maktoum",
    email: "layla.almaktoum@demo-uae.com",
    countryName: "United Arab Emirates",
    documentType: "Emirates ID",
    documentNumberMasked: "784-1990-****-1",
    idFileName: "emirates-id-verified-vault.pdf",
    proofOfAddressFileName: "dewa-utility-difc.pdf",
    status: "approved",
    submittedAt: "2026-08-14T10:00:00Z",
  },
  {
    id: "kyc-006",
    userId: "usr-006",
    userName: "Daniel Mercer",
    email: "d.mercer@thames-advisory.co.uk",
    countryName: "United Kingdom",
    documentType: "Passport",
    documentNumberMasked: "531****04",
    idFileName: "uk-passport-scan.pdf",
    proofOfAddressFileName: "thames-water-aug2026.pdf",
    status: "rejected",
    rejectionReason: "Proof of address utility bill older than 90 days.",
    submittedAt: "2026-11-12T16:40:00Z",
  },
];

export const INITIAL_ACTIVATION_REQUESTS: CryptoActivationRequest[] = [
  {
    id: "actreq-1",
    userId: "usr-003",
    userName: "Aarav Mehta",
    walletId: "WLT-USD-639104",
    tokenSymbol: "USDT",
    network: "TRC-20",
    txHash: "demo_txhash_trc20_8912a4f09c881e7b2d10a4190",
    amountUsd: 250,
    status: "pending_manual_review",
    submittedAt: "2026-12-19T08:30:00Z",
  },
  {
    id: "actreq-2",
    userId: "usr-004",
    userName: "Zainab Malik",
    walletId: "WLT-USD-552819",
    tokenSymbol: "USDC",
    network: "Polygon",
    txHash: "0xdemo_polygon_hash_7710f293c41a82e1090b22f",
    amountUsd: 100,
    status: "pending_manual_review",
    submittedAt: "2026-12-20T15:00:00Z",
  },
];

export const INITIAL_NOTIFICATIONS: WalletNotification[] = [
  {
    id: "ntf-1",
    title: "Internal USD Transfer Settled",
    body: "Transfer LED-2026-993814 of $1,250.00 USD to Omar Al-Qahtani (WLT-USD-741022) settled cleanly.",
    channel: "in_app",
    isRead: false,
    createdAt: "2026-12-18T15:41:00Z",
  },
  {
    id: "ntf-2",
    title: "KYC Verification Approved",
    body: "Your Emirates ID and DIFC address verification were approved by Compliance.",
    channel: "email_mock",
    isRead: false,
    createdAt: "2026-12-15T10:15:00Z",
  },
  {
    id: "ntf-3",
    title: "Exchange Rate Reference Updated",
    body: "Display equivalents for AED, SAR, QAR, INR, and PKR refreshed from Demo Exchange Rate Service.",
    channel: "in_app",
    isRead: true,
    createdAt: "2026-12-22T15:45:00Z",
  },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "aud-1",
    actor: "admin@vaultline-demo.com",
    actorRole: "admin",
    action: "CRYPTO_ADDRESS_VERIFIED",
    target: "TRC-20 Sandbox Address",
    details: "Confirmed prototype USDT TRC-20 receiving address status.",
    timestamp: "2026-12-22T12:10:00Z",
  },
  {
    id: "aud-2",
    actor: "layla.almaktoum@demo-uae.com",
    actorRole: "user",
    action: "DOUBLE_ENTRY_TRANSFER",
    target: "LED-2026-993814",
    details: "Debited WLT-USD-884210 ($1,250.00 USD) -> Credited WLT-USD-741022.",
    timestamp: "2026-12-18T15:40:00Z",
  },
  {
    id: "aud-3",
    actor: "compliance@vaultline-demo.com",
    actorRole: "admin",
    action: "KYC_REJECTED",
    target: "usr-006 (Daniel Mercer)",
    details: "Rejected KYC: Proof of address utility bill older than 90 days.",
    timestamp: "2026-11-12T17:05:00Z",
  },
];

export const PLATFORM_MONTHLY_SERIES = [
  { monthLabel: "Jul", volumeUsd: 1840000, activeUsers: 19400 },
  { monthLabel: "Aug", volumeUsd: 2190000, activeUsers: 20850 },
  { monthLabel: "Sep", volumeUsd: 2480000, activeUsers: 22100 },
  { monthLabel: "Oct", volumeUsd: 2890000, activeUsers: 23450 },
  { monthLabel: "Nov", volumeUsd: 3320000, activeUsers: 24610 },
  { monthLabel: "Dec", volumeUsd: 3780000, activeUsers: 25420 },
];

export const PLATFORM_COUNTRY_SERIES = [
  { countryCode: "AE", countryName: "UAE", userCount: 6840 },
  { countryCode: "SA", countryName: "Saudi Arabia", userCount: 4920 },
  { countryCode: "IN", countryName: "India", userCount: 4610 },
  { countryCode: "PK", countryName: "Pakistan", userCount: 3180 },
  { countryCode: "QA", countryName: "Qatar", userCount: 2490 },
  { countryCode: "GB", countryName: "UK", userCount: 1890 },
  { countryCode: "US", countryName: "USA", userCount: 1490 },
];

