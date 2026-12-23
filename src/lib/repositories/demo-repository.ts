import { createDemoPasswordHash } from "@/lib/security/demo-digest";
import type {
  CryptoPaymentRoute,
  CryptoTicker,
  WalletProviderId,
} from "@/data/crypto-catalog";

export type DemoUserRole = "USER" | "ADMIN";
export type DemoAccountStatus = "PENDING_VERIFICATION" | "ACTIVE" | "SUSPENDED";
export type DemoKycStatus =
  | "NOT_SUBMITTED"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED";
export type DemoTransactionType =
  | "DEMO_TOPUP"
  | "CREDIT"
  | "DEBIT"
  | "TRANSFER_IN"
  | "TRANSFER_OUT"
  | "ACTIVATION_FEE"
  | "ADMIN_ADJUSTMENT";
export type DemoTransactionStatus = "SETTLED" | "PENDING" | "FAILED";
export type DemoCryptoSubmissionStatus =
  | "PENDING_MANUAL_REVIEW"
  | "ACTIVATED"
  | "REJECTED";

export interface DemoUserRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  passwordHash: string;
  role: DemoUserRole;
  accountStatus: DemoAccountStatus;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DemoProfileRecord {
  userId: string;
  dateOfBirth: string | null;
  address: string;
  city: string;
  country: string;
  postalCode: string;
  updatedAt: string;
}

export interface DemoWalletRecord {
  id: string;
  userId: string;
  walletNumber: string;
  currency: "USD";
  demoBalance: number;
  updatedAt: string;
}

export interface DemoVirtualCardRecord {
  id: string;
  userId: string;
  walletId: string;
  holderName: string;
  lastFour: string;
  expiry: string;
  isFrozen: boolean;
  monthlyLimitUsd: number;
  spentThisMonthUsd: number;
  updatedAt: string;
}

export interface DemoUserPreferences {
  language: "en" | "ar";
  timezone: string;
}

export interface DemoKycRecord {
  id: string;
  userId: string;
  documentType: string | null;
  documentNumberMasked: string | null;
  idFileName: string | null;
  proofOfAddressFileName: string | null;
  verificationStatus: DemoKycStatus;
  submissionDate: string | null;
  reviewDate: string | null;
  rejectionReason: string | null;
  updatedAt: string;
}

export interface DemoTransactionRecord {
  id: string;
  userId: string;
  transactionType: DemoTransactionType;
  amount: number;
  currency: "USD";
  status: DemoTransactionStatus;
  reference: string;
  idempotencyKey?: string;
  counterpartyName?: string;
  counterpartyWalletNumber?: string;
  description: string;
  createdAt: string;
}

export interface DemoCryptoSubmissionRecord {
  id: string;
  userId: string;
  tokenSymbol: CryptoTicker;
  tokenName: string;
  network: string;
  standard: string;
  walletProviderId?: WalletProviderId;
  walletProviderName?: string;
  txHash: string;
  amountUsd: number;
  cryptoUnits: string;
  status: DemoCryptoSubmissionStatus;
  reviewerNote?: string;
  submittedAt: string;
  reviewedAt?: string | null;
}

export interface DemoAuditLogRecord {
  id: string;
  userId: string | null;
  actorEmail: string;
  actorRole: DemoUserRole | "SYSTEM";
  action: string;
  description: string;
  createdAt: string;
}

export interface DemoNotificationRecord {
  id: string;
  userId: string;
  title: string;
  body: string;
  channel: "IN_APP" | "EMAIL_SIM" | "COMPLIANCE" | "ADMIN_BROADCAST";
  isRead: boolean;
  createdAt: string;
}

export interface DemoSupportTicketRecord {
  id: string;
  reference: string;
  userId: string;
  userEmail: string;
  category: "Wallet & Transfers" | "KYC Compliance" | "Crypto Activation" | "General";
  subject: string;
  message: string;
  status: "OPEN" | "RESOLVED";
  createdAt: string;
  resolvedAt?: string | null;
}

export interface DemoPlatformSettings {
  allowNewRegistrations: boolean;
  requireEmailVerificationForLogin: boolean;
  demoTopUpLimitUsd: number;
  maintenanceNotice: string;
}

export interface DemoTokenRecord {
  token: string;
  userId: string;
  email: string;
  kind: "EMAIL_VERIFY" | "PASSWORD_RESET";
  expiresAt: string;
  usedAt: string | null;
}

export interface DemoSessionRecord {
  sessionId: string;
  userId: string;
  rememberMe: boolean;
  createdAt: string;
  expiresAt: string;
}

export interface DemoDatabaseSnapshot {
  version: number;
  users: DemoUserRecord[];
  profiles: DemoProfileRecord[];
  wallets: DemoWalletRecord[];
  kycApplications: DemoKycRecord[];
  transactions: DemoTransactionRecord[];
  cryptoSubmissions: DemoCryptoSubmissionRecord[];
  auditLogs: DemoAuditLogRecord[];
  notifications: DemoNotificationRecord[];
  supportTickets: DemoSupportTicketRecord[];
  virtualCards: DemoVirtualCardRecord[];
  preferences: DemoUserPreferences;
  disabledTickers: CryptoTicker[];
  disabledRouteIds: string[];
  customCryptoRoutes: CryptoPaymentRoute[];
  platformSettings: DemoPlatformSettings;
  tokens: DemoTokenRecord[];
  activeSession: DemoSessionRecord | null;
}

/**
 * Abstract persistence boundary so browser IndexedDB/localStorage storage
 * can later be swapped cleanly with a PostgreSQL/Prisma repository adapter.
 */
export interface IDemoRepository {
  loadSnapshot(): Promise<DemoDatabaseSnapshot>;
  saveSnapshot(snapshot: DemoDatabaseSnapshot): Promise<void>;
  resetToSeed(): Promise<DemoDatabaseSnapshot>;
}

export function createInitialDemoSeed(): DemoDatabaseSnapshot {
  const now = new Date().toISOString();

  const adminPass = createDemoPasswordHash("AdminDemo@123", "seedadminsalt01");
  const userPass = createDemoPasswordHash("UserDemo@123", "seedusersalt001");
  const samplePass = createDemoPasswordHash("DemoMember@123", "seedsampleslt01");

  const users: DemoUserRecord[] = [
    {
      id: "demo-admin-001",
      fullName: "Tariq Al-Hashimi (Demo Admin)",
      email: "admin@demo.com",
      phone: "+971 50 100 0001",
      country: "AE",
      passwordHash: adminPass,
      role: "ADMIN",
      accountStatus: "ACTIVE",
      emailVerified: true,
      createdAt: "2026-06-01T09:00:00Z",
      updatedAt: now,
    },
    {
      id: "demo-user-001",
      fullName: "Layla Al-Maktoum",
      email: "user@demo.com",
      phone: "+971 50 482 1930",
      country: "AE",
      passwordHash: userPass,
      role: "USER",
      accountStatus: "ACTIVE",
      emailVerified: true,
      createdAt: "2026-08-14T09:15:00Z",
      updatedAt: now,
    },
    {
      id: "demo-user-002",
      fullName: "Omar Al-Qahtani",
      email: "omar.qahtani@demo-sa.com",
      phone: "+966 55 219 8840",
      country: "SA",
      passwordHash: samplePass,
      role: "USER",
      accountStatus: "ACTIVE",
      emailVerified: true,
      createdAt: "2026-09-02T11:20:00Z",
      updatedAt: now,
    },
    {
      id: "demo-user-003",
      fullName: "Aarav Mehta",
      email: "aarav.mehta@demo-in.com",
      phone: "+91 98 201 44910",
      country: "IN",
      passwordHash: samplePass,
      role: "USER",
      accountStatus: "PENDING_VERIFICATION",
      emailVerified: true,
      createdAt: "2026-10-11T07:45:00Z",
      updatedAt: now,
    },
    {
      id: "demo-user-004",
      fullName: "Zainab Malik",
      email: "zainab.malik@demo-pk.com",
      phone: "+92 300 418 7721",
      country: "PK",
      passwordHash: samplePass,
      role: "USER",
      accountStatus: "PENDING_VERIFICATION",
      emailVerified: true,
      createdAt: "2026-11-18T14:10:00Z",
      updatedAt: now,
    },
    {
      id: "demo-user-005",
      fullName: "Daniel Mercer",
      email: "daniel.mercer@demo-uk.com",
      phone: "+44 7700 900412",
      country: "GB",
      passwordHash: samplePass,
      role: "USER",
      accountStatus: "SUSPENDED",
      emailVerified: true,
      createdAt: "2026-11-10T16:30:00Z",
      updatedAt: now,
    },
  ];

  const profiles: DemoProfileRecord[] = [
    {
      userId: "demo-admin-001",
      dateOfBirth: "1985-03-11",
      address: "Gate Village Building 08, DIFC",
      city: "Dubai",
      country: "AE",
      postalCode: "00000",
      updatedAt: now,
    },
    {
      userId: "demo-user-001",
      dateOfBirth: "1991-04-18",
      address: "Index Tower, Level 14, DIFC",
      city: "Dubai",
      country: "AE",
      postalCode: "506888",
      updatedAt: now,
    },
    {
      userId: "demo-user-002",
      dateOfBirth: "1989-07-22",
      address: "King Abdullah Financial District, Tower 3",
      city: "Riyadh",
      country: "SA",
      postalCode: "13519",
      updatedAt: now,
    },
    {
      userId: "demo-user-003",
      dateOfBirth: "1993-01-09",
      address: "Bandra Kurla Complex, G Block",
      city: "Mumbai",
      country: "IN",
      postalCode: "400051",
      updatedAt: now,
    },
    {
      userId: "demo-user-004",
      dateOfBirth: "1994-11-04",
      address: "Clifton Block 4, Shahrah-e-Firdousi",
      city: "Karachi",
      country: "PK",
      postalCode: "75600",
      updatedAt: now,
    },
    {
      userId: "demo-user-005",
      dateOfBirth: "1988-09-17",
      address: "25 Cabot Square, Canary Wharf",
      city: "London",
      country: "GB",
      postalCode: "E14 4QZ",
      updatedAt: now,
    },
  ];

  const wallets: DemoWalletRecord[] = [
    {
      id: "wlt-admin-001",
      userId: "demo-admin-001",
      walletNumber: "WLT-USD-000001",
      currency: "USD",
      demoBalance: 50000.0,
      updatedAt: now,
    },
    {
      id: "wlt-user-001",
      userId: "demo-user-001",
      walletNumber: "WLT-USD-884210",
      currency: "USD",
      demoBalance: 14850.0,
      updatedAt: now,
    },
    {
      id: "wlt-user-002",
      userId: "demo-user-002",
      walletNumber: "WLT-USD-741022",
      currency: "USD",
      demoBalance: 8420.5,
      updatedAt: now,
    },
    {
      id: "wlt-user-003",
      userId: "demo-user-003",
      walletNumber: "WLT-USD-639104",
      currency: "USD",
      demoBalance: 1200.0,
      updatedAt: now,
    },
    {
      id: "wlt-user-004",
      userId: "demo-user-004",
      walletNumber: "WLT-USD-552819",
      currency: "USD",
      demoBalance: 650.0,
      updatedAt: now,
    },
    {
      id: "wlt-user-005",
      userId: "demo-user-005",
      walletNumber: "WLT-USD-318940",
      currency: "USD",
      demoBalance: 410.0,
      updatedAt: now,
    },
  ];

  const kycApplications: DemoKycRecord[] = [
    {
      id: "kyc-admin-001",
      userId: "demo-admin-001",
      documentType: "Emirates ID",
      documentNumberMasked: "784-1985-****-1",
      idFileName: "admin-emirates-id-demo.pdf",
      proofOfAddressFileName: "difc-lease-demo.pdf",
      verificationStatus: "APPROVED",
      submissionDate: "2026-06-01T09:00:00Z",
      reviewDate: "2026-06-01T10:00:00Z",
      rejectionReason: null,
      updatedAt: now,
    },
    {
      id: "kyc-user-001",
      userId: "demo-user-001",
      documentType: "Emirates ID",
      documentNumberMasked: "784-1991-****-4",
      idFileName: "emirates-id-verified-vault.pdf",
      proofOfAddressFileName: "dewa-utility-difc.pdf",
      verificationStatus: "APPROVED",
      submissionDate: "2026-08-14T10:00:00Z",
      reviewDate: "2026-08-15T08:30:00Z",
      rejectionReason: null,
      updatedAt: now,
    },
    {
      id: "kyc-user-002",
      userId: "demo-user-002",
      documentType: "National ID",
      documentNumberMasked: "1089-****-332",
      idFileName: "saudi-national-id-demo.pdf",
      proofOfAddressFileName: "kafd-residency-demo.pdf",
      verificationStatus: "APPROVED",
      submissionDate: "2026-09-02T12:00:00Z",
      reviewDate: "2026-09-03T09:00:00Z",
      rejectionReason: null,
      updatedAt: now,
    },
    {
      id: "kyc-user-003",
      userId: "demo-user-003",
      documentType: "Passport",
      documentNumberMasked: "Z48****92",
      idFileName: "aarav-passport-demo.pdf",
      proofOfAddressFileName: "hdfc-statement-dec2026.pdf",
      verificationStatus: "PENDING_REVIEW",
      submissionDate: "2026-12-19T08:10:00Z",
      reviewDate: null,
      rejectionReason: null,
      updatedAt: now,
    },
    {
      id: "kyc-user-004",
      userId: "demo-user-004",
      documentType: "National ID",
      documentNumberMasked: "42101-****-7",
      idFileName: "cnic-front-back-demo.pdf",
      proofOfAddressFileName: "k-electric-bill-demo.pdf",
      verificationStatus: "PENDING_REVIEW",
      submissionDate: "2026-12-20T14:40:00Z",
      reviewDate: null,
      rejectionReason: null,
      updatedAt: now,
    },
    {
      id: "kyc-user-005",
      userId: "demo-user-005",
      documentType: "Passport",
      documentNumberMasked: "531****04",
      idFileName: "uk-passport-scan-demo.pdf",
      proofOfAddressFileName: "thames-water-aug2026.pdf",
      verificationStatus: "REJECTED",
      submissionDate: "2026-11-12T16:40:00Z",
      reviewDate: "2026-11-12T17:05:00Z",
      rejectionReason: "Proof of address utility bill older than 90 days (Demo Review).",
      updatedAt: now,
    },
  ];

  const transactions: DemoTransactionRecord[] = [
    {
      id: "txn-demo-101",
      userId: "demo-user-001",
      transactionType: "DEMO_TOPUP",
      amount: 10000.0,
      currency: "USD",
      status: "SETTLED",
      reference: "DEMO-TXN-994102",
      counterpartyName: "DIFC Treasury Mint (Demo)",
      counterpartyWalletNumber: "WLT-SYS-TREASURY",
      description: "Simulated DIFC treasury funding (Demo)",
      createdAt: "2026-12-10T09:15:00Z",
    },
    {
      id: "txn-demo-102",
      userId: "demo-user-001",
      transactionType: "CREDIT",
      amount: 6100.0,
      currency: "USD",
      status: "SETTLED",
      reference: "DEMO-TXN-993910",
      counterpartyName: "Gulf Advisory Retainer (Demo)",
      counterpartyWalletNumber: "WLT-USD-741022",
      description: "Simulated cross-border advisory retainer",
      createdAt: "2026-12-14T11:30:00Z",
    },
    {
      id: "txn-demo-103",
      userId: "demo-user-001",
      transactionType: "TRANSFER_OUT",
      amount: 1250.0,
      currency: "USD",
      status: "SETTLED",
      reference: "DEMO-TXN-993814",
      counterpartyName: "Omar Al-Qahtani",
      counterpartyWalletNumber: "WLT-USD-741022",
      description: "Simulated internal USD transfer to Omar Al-Qahtani",
      createdAt: "2026-12-18T15:40:00Z",
    },
    {
      id: "txn-demo-201",
      userId: "demo-user-002",
      transactionType: "TRANSFER_IN",
      amount: 1250.0,
      currency: "USD",
      status: "SETTLED",
      reference: "DEMO-TXN-993814-CR",
      counterpartyName: "Layla Al-Maktoum",
      counterpartyWalletNumber: "WLT-USD-884210",
      description: "Simulated internal transfer received from Layla Al-Maktoum",
      createdAt: "2026-12-18T15:40:00Z",
    },
    {
      id: "txn-demo-301",
      userId: "demo-user-003",
      transactionType: "DEMO_TOPUP",
      amount: 1200.0,
      currency: "USD",
      status: "SETTLED",
      reference: "DEMO-TXN-882401",
      counterpartyName: "Onboarding Demo Grant",
      counterpartyWalletNumber: "WLT-SYS-TREASURY",
      description: "Initial simulated demonstration balance",
      createdAt: "2026-10-12T08:00:00Z",
    },
  ];

  const cryptoSubmissions: DemoCryptoSubmissionRecord[] = [
    {
      id: "crypto-sub-001",
      userId: "demo-user-003",
      tokenSymbol: "USDT",
      tokenName: "Tether",
      network: "TRON (TRC-20)",
      standard: "TRC-20",
      walletProviderId: "trust",
      walletProviderName: "Trust Wallet",
      txHash: "demo_txhash_trc20_8912a4f09c881e7b2d10a4190",
      amountUsd: 250,
      cryptoUnits: "250.00 USDT",
      status: "PENDING_MANUAL_REVIEW",
      submittedAt: "2026-12-19T08:30:00Z",
    },
    {
      id: "crypto-sub-002",
      userId: "demo-user-004",
      tokenSymbol: "USDC",
      tokenName: "USD Coin",
      network: "Polygon PoS",
      standard: "Polygon POS",
      walletProviderId: "metamask",
      walletProviderName: "MetaMask",
      txHash: "0xdemo_polygon_hash_7710f293c41a82e1090b22f",
      amountUsd: 100,
      cryptoUnits: "100.00 USDC",
      status: "PENDING_MANUAL_REVIEW",
      submittedAt: "2026-12-20T15:00:00Z",
    },
  ];

  const auditLogs: DemoAuditLogRecord[] = [
    {
      id: "aud-seed-001",
      userId: "demo-admin-001",
      actorEmail: "admin@demo.com",
      actorRole: "ADMIN",
      action: "DEMO_DB_SEEDED",
      description: "Initialized local IndexedDB demonstration store with UAE & global demo records.",
      createdAt: "2026-12-20T09:00:00Z",
    },
    {
      id: "aud-seed-002",
      userId: "demo-user-001",
      actorEmail: "user@demo.com",
      actorRole: "USER",
      action: "KYC_APPROVED",
      description: "Emirates ID & DIFC residence verification approved in compliance demo workflow.",
      createdAt: "2026-08-15T08:30:00Z",
    },
    {
      id: "aud-seed-003",
      userId: "demo-user-005",
      actorEmail: "admin@demo.com",
      actorRole: "ADMIN",
      action: "KYC_REJECTED",
      description: "Marked Daniel Mercer KYC as REJECTED: Proof of address older than 90 days.",
      createdAt: "2026-11-12T17:05:00Z",
    },
  ];

  const notifications: DemoNotificationRecord[] = [
    {
      id: "ntf-seed-001",
      userId: "demo-user-001",
      title: "Demo Balance Active ($14,850.00 USD)",
      body: "Your DIFC demo treasury ledger is active with AED, SAR, QAR, INR, and PKR display conversion previews.",
      channel: "IN_APP",
      isRead: false,
      createdAt: "2026-12-21T10:00:00Z",
    },
    {
      id: "ntf-seed-002",
      userId: "demo-user-001",
      title: "KYC Verification Approved",
      body: "Your Emirates ID verification was approved in the compliance demo repository.",
      channel: "COMPLIANCE",
      isRead: true,
      createdAt: "2026-08-15T08:35:00Z",
    },
  ];

  const supportTickets: DemoSupportTicketRecord[] = [
    {
      id: "tkt-seed-001",
      reference: "TKT-90412",
      userId: "demo-user-001",
      userEmail: "user@demo.com",
      category: "Wallet & Transfers",
      subject: "Question on AED display equivalence rate updates",
      message: "Confirming whether AED conversions reflect fixed peg reference rates.",
      status: "RESOLVED",
      createdAt: "2026-12-16T11:20:00Z",
      resolvedAt: "2026-12-16T11:45:00Z",
    },
  ];

  const virtualCards: DemoVirtualCardRecord[] = wallets.map((w, idx) => {
    const owner = users.find((u) => u.id === w.userId);
    const digits = String(4280 + idx * 117).padStart(4, "0");
    return {
      id: `crd-seed-${idx + 1}`,
      userId: w.userId,
      walletId: w.id,
      holderName: (owner?.fullName ?? "DEMO MEMBER").toUpperCase().slice(0, 26),
      lastFour: digits,
      expiry: "12/29",
      isFrozen: false,
      monthlyLimitUsd: 15000,
      spentThisMonthUsd: idx === 1 ? 1250 : 0,
      updatedAt: now,
    };
  });

  return {
    version: 3,
    users,
    profiles,
    wallets,
    kycApplications,
    transactions,
    cryptoSubmissions,
    auditLogs,
    notifications,
    supportTickets,
    virtualCards,
    preferences: {
      language: "en",
      timezone: "Asia/Dubai",
    },
    disabledTickers: [],
    disabledRouteIds: [],
    customCryptoRoutes: [],
    platformSettings: {
      allowNewRegistrations: true,
      requireEmailVerificationForLogin: false,
      demoTopUpLimitUsd: 5000,
      maintenanceNotice: "",
    },
    tokens: [],
    activeSession: null,
  };
}
