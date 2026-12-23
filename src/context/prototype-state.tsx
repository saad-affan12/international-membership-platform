"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { MotionConfig } from "framer-motion";
import type { DisplayCurrency } from "@/data/currencies";
import {
  BLOCKCHAIN_NETWORKS,
  CRYPTO_ASSETS,
  SANDBOX_CRYPTO_PAYMENT_ROUTES,
  type CryptoPaymentRoute,
  type CryptoTicker,
  type NetworkId,
  type WalletProviderId,
} from "@/data/crypto-catalog";
import {
  createInitialDemoSeed,
  type DemoAccountStatus,
  type DemoAuditLogRecord,
  type DemoCryptoSubmissionRecord,
  type DemoDatabaseSnapshot,
  type DemoKycRecord,
  type DemoNotificationRecord,
  type DemoPlatformSettings,
  type DemoProfileRecord,
  type DemoSupportTicketRecord,
  type DemoTransactionRecord,
  type DemoUserRecord,
  type DemoUserRole,
  type DemoVirtualCardRecord,
  type DemoWalletRecord,
} from "@/lib/repositories/demo-repository";
import {
  DEMO_I18N,
  formatDemoDateTime,
  type DemoCopyDictionary,
  type DemoLanguage,
} from "@/data/i18n";
import {
  ToastViewport,
  type DemoToastItem,
} from "@/components/ui/toast-viewport";
import { CommandSpotlight } from "@/components/layout/command-spotlight";
import { demoRepository } from "@/lib/storage/indexeddb-demo-store";
import {
  createDemoPasswordHash,
  verifyDemoPasswordHash,
} from "@/lib/security/demo-digest";
import {
  forgotPasswordInputSchema,
  loginInputSchema,
  passwordStrengthSchema,
  profileUpdateInputSchema,
  registerInputSchema,
  resetPasswordInputSchema,
} from "@/lib/validation/auth-schemas";

interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  code?: string;
  data?: T;
}

interface DemoPlatformContextValue {
  hydrated: boolean;
  displayCurrency: DisplayCurrency;
  setDisplayCurrency: (currency: DisplayCurrency) => void;
  language: DemoLanguage;
  setLanguage: (lang: DemoLanguage) => Promise<void>;
  timezone: string;
  setTimezone: (tz: string) => Promise<void>;
  i18n: DemoCopyDictionary;
  formatTimestamp: (isoString: string) => string;
  snapshot: DemoDatabaseSnapshot;

  // Derived active payment catalog (respecting Admin toggles & custom routes)
  allPaymentRoutes: CryptoPaymentRoute[];
  activePaymentRoutes: CryptoPaymentRoute[];
  activeCryptoAssets: typeof CRYPTO_ASSETS;

  // Active Demo Authenticated User Views
  currentUser: DemoUserRecord | null;
  currentProfile: DemoProfileRecord | null;
  currentWallet: DemoWalletRecord | null;
  currentVirtualCard: DemoVirtualCardRecord | null;
  currentKyc: DemoKycRecord | null;
  currentTransactions: DemoTransactionRecord[];
  currentCryptoSubmissions: DemoCryptoSubmissionRecord[];
  currentNotifications: DemoNotificationRecord[];
  currentSupportTickets: DemoSupportTicketRecord[];
  unreadNotificationCount: number;

  // Interactive Toast Stream
  toasts: DemoToastItem[];
  pushToast: (toast: Omit<DemoToastItem, "id">) => void;
  dismissToast: (id: string) => void;

  // Auth Actions
  registerUser: (input: {
    fullName: string;
    email: string;
    phone: string;
    country: string;
    password: string;
    confirmPassword: string;
    acceptTerms: boolean;
  }) => Promise<ActionResult<{ email: string; verificationPath: string }>>;
  verifyEmailToken: (token: string) => Promise<ActionResult<{ email: string }>>;
  resendVerification: (
    email: string
  ) => Promise<ActionResult<{ verificationPath?: string; message: string }>>;
  loginUser: (input: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<ActionResult<{ user: DemoUserRecord }>>;
  logoutUser: () => Promise<void>;
  requestPasswordReset: (
    email: string
  ) => Promise<ActionResult<{ message: string; resetPath?: string }>>;
  resetPasswordWithToken: (input: {
    token: string;
    password: string;
    confirmPassword: string;
  }) => Promise<ActionResult>;

  // Member Actions
  updateProfile: (input: {
    fullName: string;
    phone: string;
    dateOfBirth?: string | null;
    address?: string;
    city?: string;
    country: string;
    postalCode?: string;
  }) => Promise<ActionResult>;
  changeDemoPassword: (input: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<ActionResult>;
  demoTopUpUsd: (input: {
    amountUsd: number;
    sourceLabel?: string;
  }) => Promise<ActionResult<{ newBalance: number; reference: string }>>;
  submitKycApplication: (input: {
    documentType: "Passport" | "Emirates ID" | "National ID";
    documentNumber: string;
    idFileName: string;
    proofOfAddressFileName: string;
  }) => Promise<ActionResult>;
  submitCryptoPayment: (input: {
    routeId: string;
    walletProviderId?: WalletProviderId;
    walletProviderName?: string;
    txHash: string;
    amountUsd: number;
    cryptoUnits: string;
  }) => Promise<ActionResult<{ submission: DemoCryptoSubmissionRecord }>>;
  executeWalletTransfer: (input: {
    recipientWalletNumber: string;
    amountUsd: number;
    note: string;
    idempotencyKey: string;
  }) => Promise<ActionResult<{ reference: string }>>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markNotificationsRead: () => Promise<void>;
  toggleVirtualCardFreeze: () => Promise<ActionResult<{ isFrozen: boolean }>>;
  updateVirtualCardLimit: (monthlyLimitUsd: number) => Promise<ActionResult>;
  submitSupportTicket: (input: {
    category: DemoSupportTicketRecord["category"];
    subject: string;
    message: string;
  }) => Promise<ActionResult<{ reference: string }>>;

  // Admin RBAC Actions
  adminCreateDemoUser: (input: {
    fullName: string;
    email: string;
    phone: string;
    country: string;
    password: string;
    role: DemoUserRole;
    initialBalanceUsd: number;
  }) => Promise<ActionResult<{ user: DemoUserRecord }>>;
  adminSetAccountStatus: (input: {
    userId: string;
    accountStatus: DemoAccountStatus;
  }) => Promise<ActionResult>;
  adminReviewKyc: (input: {
    userId: string;
    decision: "APPROVED" | "REJECTED";
    rejectionReason?: string;
  }) => Promise<ActionResult>;
  adminReviewCryptoActivation: (input: {
    submissionId: string;
    decision: "ACTIVATED" | "REJECTED";
    note?: string;
  }) => Promise<ActionResult>;
  adminAdjustUsdBalance: (input: {
    userId: string;
    deltaUsd: number;
    reason: string;
  }) => Promise<ActionResult>;
  adminToggleCryptoTicker: (ticker: CryptoTicker) => Promise<ActionResult>;
  adminToggleCryptoRoute: (routeId: string) => Promise<ActionResult>;
  adminAddCryptoRoute: (input: {
    tokenSymbol: CryptoTicker;
    networkId: NetworkId;
    address: string;
    minActivationUsd: number;
  }) => Promise<ActionResult>;
  adminBroadcastNotification: (input: {
    targetUserId: "ALL" | string;
    title: string;
    body: string;
    channel: DemoNotificationRecord["channel"];
  }) => Promise<ActionResult<{ count: number }>>;
  adminResolveSupportTicket: (ticketId: string) => Promise<ActionResult>;
  adminUpdatePlatformSettings: (
    partial: Partial<DemoPlatformSettings>
  ) => Promise<ActionResult>;
  resetDemoDatabase: () => Promise<void>;

  activeUser: {
    walletId: string;
    fullName: string;
  };
}

const DemoPlatformContext = createContext<DemoPlatformContextValue | null>(null);

function generateDemoToken(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "")
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  return `${prefix}_${rand}`;
}

function maskDocumentNumber(raw: string): string {
  const clean = raw.trim();
  if (clean.length <= 5) return "****";
  return `${clean.slice(0, 3)}****${clean.slice(-2)}`;
}

export function PrototypeProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>("AED");
  const [toasts, setToasts] = useState<DemoToastItem[]>([]);
  const [snapshot, setSnapshot] = useState<DemoDatabaseSnapshot>(() =>
    createInitialDemoSeed()
  );
  const snapshotRef = useRef<DemoDatabaseSnapshot>(snapshot);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<DemoToastItem, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const language: DemoLanguage = snapshot.preferences?.language ?? "en";
  const timezone: string = snapshot.preferences?.timezone ?? "Asia/Dubai";
  const i18n = DEMO_I18N[language];

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  useEffect(() => {
    let active = true;
    demoRepository.loadSnapshot().then((loaded) => {
      if (!active) return;
      snapshotRef.current = loaded;
      setSnapshot(loaded);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const commitSnapshot = useCallback(
    async (
      updater: (prev: DemoDatabaseSnapshot) => DemoDatabaseSnapshot
    ): Promise<DemoDatabaseSnapshot> => {
      const next = updater(snapshotRef.current);
      snapshotRef.current = next;
      setSnapshot(next);
      await demoRepository.saveSnapshot(next);
      return next;
    },
    []
  );

  // Payment catalog honoring Admin toggles & custom routes
  const allPaymentRoutes = useMemo(() => {
    const disabledSet = new Set(snapshot.disabledRouteIds ?? []);
    const disabledTickers = new Set(snapshot.disabledTickers ?? []);
    return [...SANDBOX_CRYPTO_PAYMENT_ROUTES, ...(snapshot.customCryptoRoutes ?? [])].map(
      (r) => ({
        ...r,
        isActive: !disabledSet.has(r.id) && !disabledTickers.has(r.tokenSymbol),
      })
    );
  }, [snapshot.disabledRouteIds, snapshot.disabledTickers, snapshot.customCryptoRoutes]);

  const activePaymentRoutes = useMemo(
    () => allPaymentRoutes.filter((r) => r.isActive),
    [allPaymentRoutes]
  );

  const activeCryptoAssets = useMemo(() => {
    const disabledTickers = new Set(snapshot.disabledTickers ?? []);
    return CRYPTO_ASSETS.filter((a) => !disabledTickers.has(a.ticker));
  }, [snapshot.disabledTickers]);

  // Active Demo Session
  const currentUser = useMemo(() => {
    const sess = snapshot.activeSession;
    if (!sess) return null;
    if (new Date(sess.expiresAt) <= new Date()) return null;
    const found = snapshot.users.find((u) => u.id === sess.userId) ?? null;
    if (!found || found.accountStatus === "SUSPENDED") return null;
    return found;
  }, [snapshot]);

  const currentProfile = useMemo(
    () =>
      currentUser
        ? snapshot.profiles.find((p) => p.userId === currentUser.id) ?? null
        : null,
    [snapshot.profiles, currentUser]
  );

  const currentWallet = useMemo(
    () =>
      currentUser
        ? snapshot.wallets.find((w) => w.userId === currentUser.id) ?? null
        : null,
    [snapshot.wallets, currentUser]
  );

  const currentVirtualCard = useMemo(
    () =>
      currentUser
        ? (snapshot.virtualCards ?? []).find((c) => c.userId === currentUser.id) ?? null
        : null,
    [snapshot.virtualCards, currentUser]
  );

  const currentKyc = useMemo(
    () =>
      currentUser
        ? snapshot.kycApplications.find((k) => k.userId === currentUser.id) ??
          null
        : null,
    [snapshot.kycApplications, currentUser]
  );

  const currentTransactions = useMemo(() => {
    if (!currentUser) return [];
    return snapshot.transactions
      .filter((t) => t.userId === currentUser.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [snapshot.transactions, currentUser]);

  const currentCryptoSubmissions = useMemo(() => {
    if (!currentUser) return [];
    return snapshot.cryptoSubmissions
      .filter((c) => c.userId === currentUser.id)
      .sort(
        (a, b) =>
          new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      );
  }, [snapshot.cryptoSubmissions, currentUser]);

  const currentNotifications = useMemo(() => {
    if (!currentUser) return [];
    return snapshot.notifications
      .filter((n) => n.userId === currentUser.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [snapshot.notifications, currentUser]);

  const currentSupportTickets = useMemo(() => {
    if (!currentUser) return [];
    return (snapshot.supportTickets ?? [])
      .filter((t) => t.userId === currentUser.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }, [snapshot.supportTickets, currentUser]);

  const unreadNotificationCount = useMemo(
    () => currentNotifications.filter((n) => !n.isRead).length,
    [currentNotifications]
  );

  const registerUser = useCallback<DemoPlatformContextValue["registerUser"]>(
    async (input) => {
      if (!snapshotRef.current.platformSettings.allowNewRegistrations) {
        return {
          ok: false,
          error:
            "New registrations are currently paused in Admin Platform Settings.",
        };
      }

      const parsed = registerInputSchema.safeParse(input);
      if (!parsed.success) {
        return {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Invalid registration details.",
        };
      }

      const clean = parsed.data;
      const existing = snapshotRef.current.users.find(
        (u) => u.email.toLowerCase() === clean.email
      );
      if (existing) {
        return {
          ok: false,
          error: "An account with this email address is already registered.",
        };
      }

      const now = new Date().toISOString();
      const userId = `demo-usr-${Date.now()}`;
      const existingWalletNums = new Set(
        snapshotRef.current.wallets.map((w) => w.walletNumber)
      );
      let walletNumber = `WLT-USD-${Math.floor(100000 + Math.random() * 900000)}`;
      while (existingWalletNums.has(walletNumber)) {
        walletNumber = `WLT-USD-${Math.floor(100000 + Math.random() * 900000)}`;
      }

      const newUser: DemoUserRecord = {
        id: userId,
        fullName: clean.fullName,
        email: clean.email,
        phone: clean.phone,
        country: clean.country.toUpperCase(),
        passwordHash: createDemoPasswordHash(clean.password),
        role: "USER",
        accountStatus: "PENDING_VERIFICATION",
        emailVerified: false,
        createdAt: now,
        updatedAt: now,
      };

      const newProfile: DemoProfileRecord = {
        userId,
        dateOfBirth: null,
        address: "",
        city: "",
        country: clean.country.toUpperCase(),
        postalCode: "",
        updatedAt: now,
      };

      const newWallet: DemoWalletRecord = {
        id: `wlt-${Date.now()}`,
        userId,
        walletNumber,
        currency: "USD",
        demoBalance: 250.0,
        updatedAt: now,
      };

      const newKyc: DemoKycRecord = {
        id: `kyc-${Date.now()}`,
        userId,
        documentType: null,
        documentNumberMasked: null,
        idFileName: null,
        proofOfAddressFileName: null,
        verificationStatus: "NOT_SUBMITTED",
        submissionDate: null,
        reviewDate: null,
        rejectionReason: null,
        updatedAt: now,
      };

      const starterTx: DemoTransactionRecord = {
        id: `txn-${Date.now()}`,
        userId,
        transactionType: "DEMO_TOPUP",
        amount: 250.0,
        currency: "USD",
        status: "SETTLED",
        reference: `DEMO-REG-${Math.floor(100000 + Math.random() * 900000)}`,
        counterpartyName: "Vaultline Onboarding Grant (DEMO)",
        counterpartyWalletNumber: "WLT-SYS-DEMO",
        description: "Simulated onboarding starter balance (Demo Only)",
        createdAt: now,
      };

      const verifyToken = generateDemoToken("verify");
      const welcomeNotification: DemoNotificationRecord = {
        id: `ntf-${Date.now()}`,
        userId,
        title: "Welcome to Vaultline Demo",
        body: "Your demo USD wallet ($250.00 starter balance) is ready. Complete your profile and KYC verification anytime.",
        channel: "IN_APP",
        isRead: false,
        createdAt: now,
      };

      const regAudit: DemoAuditLogRecord = {
        id: `aud-${Date.now()}`,
        userId,
        actorEmail: clean.email,
        actorRole: "USER",
        action: "USER_REGISTERED",
        description: `Registered new demo account (${clean.country.toUpperCase()}) with wallet ${walletNumber}.`,
        createdAt: now,
      };

      const newCard: DemoVirtualCardRecord = {
        id: `crd-${Date.now()}`,
        userId,
        walletId: newWallet.id,
        holderName: clean.fullName.toUpperCase().slice(0, 26),
        lastFour: String(Math.floor(4000 + Math.random() * 5999)),
        expiry: "12/29",
        isFrozen: false,
        monthlyLimitUsd: 10000,
        spentThisMonthUsd: 0,
        updatedAt: now,
      };

      await commitSnapshot((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        profiles: [newProfile, ...prev.profiles],
        wallets: [newWallet, ...prev.wallets],
        virtualCards: [newCard, ...(prev.virtualCards ?? [])],
        kycApplications: [newKyc, ...prev.kycApplications],
        transactions: [starterTx, ...prev.transactions],
        notifications: [welcomeNotification, ...prev.notifications],
        tokens: [
          {
            token: verifyToken,
            userId,
            email: clean.email,
            kind: "EMAIL_VERIFY",
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            usedAt: null,
          },
          ...prev.tokens,
        ],
        auditLogs: [regAudit, ...prev.auditLogs],
      }));

      return {
        ok: true,
        data: {
          email: clean.email,
          verificationPath: `/verify-email?token=${verifyToken}`,
        },
      };
    },
    [commitSnapshot]
  );

  const verifyEmailToken = useCallback<
    DemoPlatformContextValue["verifyEmailToken"]
  >(
    async (rawToken) => {
      const tokenStr = rawToken.trim();
      const record = snapshotRef.current.tokens.find(
        (t) => t.token === tokenStr && t.kind === "EMAIL_VERIFY"
      );
      if (!record) {
        return { ok: false, error: "Verification token is invalid or unrecognized." };
      }
      if (record.usedAt) {
        return { ok: false, error: "This verification token has already been used." };
      }
      if (new Date(record.expiresAt) <= new Date()) {
        return { ok: false, error: "Verification token has expired." };
      }

      const now = new Date().toISOString();
      await commitSnapshot((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === record.userId
            ? {
                ...u,
                emailVerified: true,
                accountStatus:
                  u.accountStatus === "PENDING_VERIFICATION"
                    ? "ACTIVE"
                    : u.accountStatus,
                updatedAt: now,
              }
            : u
        ),
        tokens: prev.tokens.map((t) =>
          t.token === tokenStr ? { ...t, usedAt: now } : t
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: record.userId,
            actorEmail: record.email,
            actorRole: "USER",
            action: "EMAIL_VERIFIED",
            description: `Completed simulated email verification for ${record.email}.`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      return { ok: true, data: { email: record.email } };
    },
    [commitSnapshot]
  );

  const resendVerification = useCallback<
    DemoPlatformContextValue["resendVerification"]
  >(
    async (rawEmail) => {
      const cleanEmail = rawEmail.trim().toLowerCase();
      const user = snapshotRef.current.users.find(
        (u) => u.email.toLowerCase() === cleanEmail
      );
      if (!user || user.emailVerified) {
        return {
          ok: true,
          data: {
            message:
              "If an unverified demo account matches that email, a simulated link has been generated.",
          },
        };
      }

      const token = generateDemoToken("verify");
      await commitSnapshot((prev) => ({
        ...prev,
        tokens: [
          {
            token,
            userId: user.id,
            email: user.email,
            kind: "EMAIL_VERIFY",
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
            usedAt: null,
          },
          ...prev.tokens,
        ],
      }));

      return {
        ok: true,
        data: {
          message: "Simulated email verification link generated.",
          verificationPath: `/verify-email?token=${token}`,
        },
      };
    },
    [commitSnapshot]
  );

  const loginUser = useCallback<DemoPlatformContextValue["loginUser"]>(
    async (input) => {
      const parsed = loginInputSchema.safeParse(input);
      if (!parsed.success) {
        return {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Enter a valid email and password.",
        };
      }

      const clean = parsed.data;
      const user = snapshotRef.current.users.find(
        (u) => u.email.toLowerCase() === clean.email
      );
      if (!user || !verifyDemoPasswordHash(clean.password, user.passwordHash)) {
        return { ok: false, error: "Invalid email or password." };
      }

      if (user.accountStatus === "SUSPENDED") {
        return {
          ok: false,
          code: "ACCOUNT_SUSPENDED",
          error:
            "This demo account has been suspended by an administrator. Log in as Admin to reinstate it.",
        };
      }

      if (
        snapshotRef.current.platformSettings.requireEmailVerificationForLogin &&
        !user.emailVerified
      ) {
        return {
          ok: false,
          code: "EMAIL_NOT_VERIFIED",
          error:
            "Email verification is currently required by Platform Settings. Use the Verify Email link below.",
        };
      }

      const now = new Date().toISOString();
      const ttlMs = clean.rememberMe
        ? 30 * 24 * 60 * 60 * 1000
        : 12 * 60 * 60 * 1000;

      await commitSnapshot((prev) => ({
        ...prev,
        activeSession: {
          sessionId: generateDemoToken("sess"),
          userId: user.id,
          rememberMe: Boolean(clean.rememberMe),
          createdAt: now,
          expiresAt: new Date(Date.now() + ttlMs).toISOString(),
        },
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: user.id,
            actorEmail: user.email,
            actorRole: user.role,
            action: "DEMO_LOGIN_SUCCESS",
            description: `Signed into local IndexedDB demo session (${user.role}).`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      return { ok: true, data: { user } };
    },
    [commitSnapshot]
  );

  const logoutUser = useCallback(async () => {
    const actor = snapshotRef.current.users.find(
      (u) => u.id === snapshotRef.current.activeSession?.userId
    );
    const now = new Date().toISOString();
    await commitSnapshot((prev) => ({
      ...prev,
      activeSession: null,
      auditLogs: actor
        ? [
            {
              id: `aud-${Date.now()}`,
              userId: actor.id,
              actorEmail: actor.email,
              actorRole: actor.role,
              action: "DEMO_LOGOUT",
              description: "Closed local IndexedDB demo session.",
              createdAt: now,
            },
            ...prev.auditLogs,
          ]
        : prev.auditLogs,
    }));
  }, [commitSnapshot]);

  const requestPasswordReset = useCallback<
    DemoPlatformContextValue["requestPasswordReset"]
  >(
    async (rawEmail) => {
      const parsed = forgotPasswordInputSchema.safeParse({ email: rawEmail });
      if (!parsed.success) {
        return { ok: false, error: "Enter a valid email address." };
      }

      const email = parsed.data.email;
      const user = snapshotRef.current.users.find(
        (u) => u.email.toLowerCase() === email
      );
      if (!user) {
        return {
          ok: true,
          data: {
            message:
              "If this email exists in the local Demo DB, a simulated password reset link has been generated.",
          },
        };
      }

      const token = generateDemoToken("reset");
      const now = new Date().toISOString();
      await commitSnapshot((prev) => ({
        ...prev,
        tokens: [
          {
            token,
            userId: user.id,
            email: user.email,
            kind: "PASSWORD_RESET",
            expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
            usedAt: null,
          },
          ...prev.tokens,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: user.id,
            actorEmail: user.email,
            actorRole: user.role,
            action: "PASSWORD_RESET_REQUESTED",
            description: "Generated simulated single-use password reset token.",
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      return {
        ok: true,
        data: {
          message: "Simulated reset link generated below for demo testing.",
          resetPath: `/reset-password?token=${token}`,
        },
      };
    },
    [commitSnapshot]
  );

  const resetPasswordWithToken = useCallback<
    DemoPlatformContextValue["resetPasswordWithToken"]
  >(
    async (input) => {
      const parsed = resetPasswordInputSchema.safeParse(input);
      if (!parsed.success) {
        return {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Invalid password reset input.",
        };
      }

      const { token, password } = parsed.data;
      const record = snapshotRef.current.tokens.find(
        (t) => t.token === token.trim() && t.kind === "PASSWORD_RESET"
      );
      if (!record) {
        return { ok: false, error: "Reset token is invalid." };
      }
      if (record.usedAt) {
        return { ok: false, error: "This reset token has already been used." };
      }
      if (new Date(record.expiresAt) <= new Date()) {
        return { ok: false, error: "Reset token has expired." };
      }

      const now = new Date().toISOString();
      const nextHash = createDemoPasswordHash(password);

      await commitSnapshot((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === record.userId
            ? { ...u, passwordHash: nextHash, updatedAt: now }
            : u
        ),
        tokens: prev.tokens.map((t) =>
          t.token === record.token ? { ...t, usedAt: now } : t
        ),
        activeSession:
          prev.activeSession?.userId === record.userId
            ? null
            : prev.activeSession,
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: record.userId,
            actorEmail: record.email,
            actorRole: "USER",
            action: "PASSWORD_RESET_COMPLETED",
            description: "Replaced demo password hash and invalidated single-use reset token.",
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      return { ok: true };
    },
    [commitSnapshot]
  );

  const updateProfile = useCallback<DemoPlatformContextValue["updateProfile"]>(
    async (input) => {
      if (!currentUser) {
        return { ok: false, error: "Please sign in first." };
      }
      const parsed = profileUpdateInputSchema.safeParse(input);
      if (!parsed.success) {
        return {
          ok: false,
          error: parsed.error.issues[0]?.message ?? "Invalid profile data.",
        };
      }

      const clean = parsed.data;
      const now = new Date().toISOString();
      await commitSnapshot((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                fullName: clean.fullName,
                phone: clean.phone,
                country: clean.country.toUpperCase(),
                updatedAt: now,
              }
            : u
        ),
        profiles: [
          ...prev.profiles.filter((p) => p.userId !== currentUser.id),
          {
            userId: currentUser.id,
            dateOfBirth: clean.dateOfBirth || null,
            address: clean.address || "",
            city: clean.city || "",
            country: clean.country.toUpperCase(),
            postalCode: clean.postalCode || "",
            updatedAt: now,
          },
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: currentUser.id,
            actorEmail: currentUser.email,
            actorRole: currentUser.role,
            action: "PROFILE_UPDATED",
            description: `Updated profile details (${clean.country.toUpperCase()}, ${clean.city || "N/A"}) in IndexedDB.`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      pushToast({
        tone: "success",
        title: "Profile Saved",
        message: "Personal details and residency address updated.",
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const changeDemoPassword = useCallback<
    DemoPlatformContextValue["changeDemoPassword"]
  >(
    async (input) => {
      if (!currentUser) {
        return { ok: false, error: "Please sign in first." };
      }
      if (!verifyDemoPasswordHash(input.currentPassword, currentUser.passwordHash)) {
        return { ok: false, error: "Current password does not match." };
      }
      const pwdCheck = passwordStrengthSchema.safeParse(input.newPassword);
      if (!pwdCheck.success) {
        return {
          ok: false,
          error: pwdCheck.error.issues[0]?.message ?? "New password does not meet strength requirements.",
        };
      }
      if (input.newPassword !== input.confirmPassword) {
        return { ok: false, error: "New passwords do not match." };
      }

      const now = new Date().toISOString();
      const nextHash = createDemoPasswordHash(input.newPassword);
      await commitSnapshot((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? { ...u, passwordHash: nextHash, updatedAt: now }
            : u
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: currentUser.id,
            actorEmail: currentUser.email,
            actorRole: currentUser.role,
            action: "PASSWORD_CHANGED",
            description: "User updated demo password from My Profile.",
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      pushToast({
        tone: "success",
        title: "Password Updated",
        message: "Your demo password hash has been rotated cleanly.",
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const demoTopUpUsd = useCallback<DemoPlatformContextValue["demoTopUpUsd"]>(
    async ({ amountUsd, sourceLabel }) => {
      if (!currentUser || !currentWallet) {
        return { ok: false, error: "Please sign in first." };
      }
      const limit = snapshotRef.current.platformSettings.demoTopUpLimitUsd;
      const cleanAmt = Number(amountUsd);
      if (!Number.isFinite(cleanAmt) || cleanAmt < 10 || cleanAmt > limit) {
        return {
          ok: false,
          error: `Demo top-up must be between $10.00 and $${limit.toLocaleString()} USD per simulation.`,
        };
      }

      const now = new Date().toISOString();
      const nextBalance = Number((currentWallet.demoBalance + cleanAmt).toFixed(2));
      const ref = `DEMO-TOPUP-${Math.floor(100000 + Math.random() * 900000)}`;

      await commitSnapshot((prev) => ({
        ...prev,
        wallets: prev.wallets.map((w) =>
          w.id === currentWallet.id
            ? { ...w, demoBalance: nextBalance, updatedAt: now }
            : w
        ),
        transactions: [
          {
            id: `txn-topup-${Date.now()}`,
            userId: currentUser.id,
            transactionType: "DEMO_TOPUP",
            amount: cleanAmt,
            currency: "USD",
            status: "SETTLED",
            reference: ref,
            counterpartyName: sourceLabel || "Simulated USD Mint Faucet (Demo)",
            counterpartyWalletNumber: "WLT-SYS-TREASURY",
            description: `Simulated wallet deposit (${sourceLabel || "Instant Demo Funding"})`,
            createdAt: now,
          },
          ...prev.transactions,
        ],
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            userId: currentUser.id,
            title: `Demo Deposit Credited (+$${cleanAmt.toFixed(2)} USD)`,
            body: `Simulated deposit ${ref} added to ${currentWallet.walletNumber}.`,
            channel: "IN_APP",
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: currentUser.id,
            actorEmail: currentUser.email,
            actorRole: currentUser.role,
            action: "DEMO_WALLET_TOPUP",
            description: `Credited +$${cleanAmt.toFixed(2)} demo USD to ${currentWallet.walletNumber} (${ref}).`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      pushToast({
        tone: "success",
        title: `+$${cleanAmt.toFixed(2)} USD Funded (Demo)`,
        message: `Reference ${ref} settled into your USD wallet.`,
      });
      return { ok: true, data: { newBalance: nextBalance, reference: ref } };
    },
    [commitSnapshot, currentUser, currentWallet, pushToast]
  );

  const submitKycApplication = useCallback<
    DemoPlatformContextValue["submitKycApplication"]
  >(
    async (input) => {
      if (!currentUser) {
        return { ok: false, error: "Please sign in first." };
      }
      if (!input.documentNumber.trim()) {
        return { ok: false, error: "Enter a document number." };
      }

      const now = new Date().toISOString();
      const masked = maskDocumentNumber(input.documentNumber);

      await commitSnapshot((prev) => {
        const existing = prev.kycApplications.find(
          (k) => k.userId === currentUser.id
        );
        const updatedRecord: DemoKycRecord = {
          id: existing?.id ?? `kyc-${Date.now()}`,
          userId: currentUser.id,
          documentType: input.documentType,
          documentNumberMasked: masked,
          idFileName: input.idFileName || "identity-document-demo.pdf",
          proofOfAddressFileName:
            input.proofOfAddressFileName || "address-proof-demo.pdf",
          verificationStatus: "PENDING_REVIEW",
          submissionDate: now,
          reviewDate: null,
          rejectionReason: null,
          updatedAt: now,
        };

        return {
          ...prev,
          kycApplications: [
            updatedRecord,
            ...prev.kycApplications.filter((k) => k.userId !== currentUser.id),
          ],
          notifications: [
            {
              id: `ntf-${Date.now()}`,
              userId: currentUser.id,
              title: "Demo KYC Application Submitted",
              body: `${input.documentType} (${masked}) queued for Compliance Review.`,
              channel: "COMPLIANCE",
              isRead: false,
              createdAt: now,
            },
            ...prev.notifications,
          ],
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              userId: currentUser.id,
              actorEmail: currentUser.email,
              actorRole: currentUser.role,
              action: "KYC_SUBMITTED",
              description: `Submitted demo KYC package (${input.documentType}, ${input.idFileName}).`,
              createdAt: now,
            },
            ...prev.auditLogs,
          ],
        };
      });

      pushToast({
        tone: "info",
        title: "KYC Package Queued",
        message: `${input.documentType} submitted for demo compliance review.`,
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const submitCryptoPayment = useCallback<
    DemoPlatformContextValue["submitCryptoPayment"]
  >(
    async (input) => {
      if (!currentUser) {
        return {
          ok: false,
          error: "Sign in to persist crypto activation submissions to your demo profile.",
        };
      }
      const route = allPaymentRoutes.find((r) => r.id === input.routeId);
      if (!route || !route.isActive) {
        return { ok: false, error: "Selected cryptocurrency route is currently unavailable." };
      }
      const trimmedHash = input.txHash.trim();
      if (trimmedHash.length < 10) {
        return {
          ok: false,
          error: "Transaction reference must be at least 10 characters.",
        };
      }

      const now = new Date().toISOString();
      const submission: DemoCryptoSubmissionRecord = {
        id: `crypto-sub-${Date.now()}`,
        userId: currentUser.id,
        tokenSymbol: route.tokenSymbol,
        tokenName: route.tokenName,
        network: route.network,
        standard: route.standard,
        walletProviderId: input.walletProviderId,
        walletProviderName: input.walletProviderName,
        txHash: trimmedHash,
        amountUsd: input.amountUsd,
        cryptoUnits: input.cryptoUnits,
        status: "PENDING_MANUAL_REVIEW",
        submittedAt: now,
      };

      await commitSnapshot((prev) => ({
        ...prev,
        cryptoSubmissions: [submission, ...prev.cryptoSubmissions],
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            userId: currentUser.id,
            title: `Crypto Payment Submitted (${route.tokenSymbol})`,
            body: `${input.cryptoUnits} on ${route.network} queued for manual DEMO review.`,
            channel: "COMPLIANCE",
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: currentUser.id,
            actorEmail: currentUser.email,
            actorRole: currentUser.role,
            action: "CRYPTO_ACTIVATION_SUBMITTED",
            description: `Submitted simulated ${route.tokenName} (${route.tokenSymbol}) on ${route.network}: ${trimmedHash}`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      pushToast({
        tone: "info",
        title: `${route.tokenSymbol} Reference Submitted`,
        message: `${input.cryptoUnits} on ${route.network} queued for review.`,
      });
      return { ok: true, data: { submission } };
    },
    [commitSnapshot, currentUser, allPaymentRoutes, pushToast]
  );

  const executeWalletTransfer = useCallback<
    DemoPlatformContextValue["executeWalletTransfer"]
  >(
    async (input) => {
      if (!currentUser || !currentWallet) {
        return { ok: false, error: "Please sign in first." };
      }

      const amount = Number(input.amountUsd);
      if (!Number.isFinite(amount) || amount <= 0) {
        return { ok: false, error: "Enter a positive USD amount." };
      }
      if (amount > currentWallet.demoBalance) {
        return {
          ok: false,
          error: "Insufficient USD demo balance. Negative balances are prevented.",
        };
      }

      const recWalletNum = input.recipientWalletNumber.trim().toUpperCase();
      if (recWalletNum === currentWallet.walletNumber) {
        return { ok: false, error: "Cannot transfer to your own wallet." };
      }

      const recipientWallet = snapshotRef.current.wallets.find(
        (w) => w.walletNumber.toUpperCase() === recWalletNum
      );
      if (!recipientWallet) {
        return {
          ok: false,
          error: "Recipient wallet number was not found in the demo directory.",
        };
      }
      const recipientUser = snapshotRef.current.users.find(
        (u) => u.id === recipientWallet.userId
      );
      if (!recipientUser || recipientUser.accountStatus === "SUSPENDED") {
        return {
          ok: false,
          error: "Recipient account is suspended or unavailable.",
        };
      }

      const duplicate = snapshotRef.current.transactions.some(
        (t) =>
          t.userId === currentUser.id &&
          t.idempotencyKey &&
          t.idempotencyKey === input.idempotencyKey
      );
      if (duplicate) {
        return {
          ok: false,
          error: "Duplicate transfer blocked by idempotency key check.",
        };
      }

      const now = new Date().toISOString();
      const baseRef = `DEMO-LED-${Math.floor(100000 + Math.random() * 900000)}`;
      const cleanNote = input.note.trim() || "Internal USD transfer (Demo)";

      const debitTx: DemoTransactionRecord = {
        id: `txn-dr-${Date.now()}`,
        userId: currentUser.id,
        transactionType: "TRANSFER_OUT",
        amount,
        currency: "USD",
        status: "SETTLED",
        reference: baseRef,
        idempotencyKey: input.idempotencyKey,
        counterpartyName: recipientUser.fullName,
        counterpartyWalletNumber: recipientWallet.walletNumber,
        description: `${cleanNote} -> ${recipientWallet.walletNumber}`,
        createdAt: now,
      };

      const creditTx: DemoTransactionRecord = {
        id: `txn-cr-${Date.now() + 1}`,
        userId: recipientUser.id,
        transactionType: "TRANSFER_IN",
        amount,
        currency: "USD",
        status: "SETTLED",
        reference: `${baseRef}-CR`,
        counterpartyName: currentUser.fullName,
        counterpartyWalletNumber: currentWallet.walletNumber,
        description: `${cleanNote} <- ${currentWallet.walletNumber}`,
        createdAt: now,
      };

      await commitSnapshot((prev) => ({
        ...prev,
        wallets: prev.wallets.map((w) => {
          if (w.id === currentWallet.id) {
            return {
              ...w,
              demoBalance: Number((w.demoBalance - amount).toFixed(2)),
              updatedAt: now,
            };
          }
          if (w.id === recipientWallet.id) {
            return {
              ...w,
              demoBalance: Number((w.demoBalance + amount).toFixed(2)),
              updatedAt: now,
            };
          }
          return w;
        }),
        transactions: [debitTx, creditTx, ...prev.transactions],
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            userId: currentUser.id,
            title: `Sent $${amount.toFixed(2)} USD (Demo)`,
            body: `Simulated internal transfer ${baseRef} to ${recipientUser.fullName} settled.`,
            channel: "IN_APP",
            isRead: false,
            createdAt: now,
          },
          {
            id: `ntf-rc-${Date.now() + 1}`,
            userId: recipientUser.id,
            title: `Received $${amount.toFixed(2)} USD (Demo)`,
            body: `Received simulated transfer ${baseRef}-CR from ${currentUser.fullName}.`,
            channel: "IN_APP",
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: currentUser.id,
            actorEmail: currentUser.email,
            actorRole: currentUser.role,
            action: "DEMO_DOUBLE_ENTRY_TRANSFER",
            description: `Transferred $${amount.toFixed(2)} USD from ${currentWallet.walletNumber} to ${recipientWallet.walletNumber} (Ref ${baseRef}).`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      pushToast({
        tone: "success",
        title: `Sent $${amount.toFixed(2)} USD (Demo)`,
        message: `Transfer ${baseRef} to ${recipientUser.fullName} settled atomically.`,
      });
      return { ok: true, data: { reference: baseRef } };
    },
    [commitSnapshot, currentUser, currentWallet, pushToast]
  );

  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      if (!currentUser) return;
      await commitSnapshot((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId && n.userId === currentUser.id
            ? { ...n, isRead: true }
            : n
        ),
      }));
    },
    [commitSnapshot, currentUser]
  );

  const markNotificationsRead = useCallback(async () => {
    if (!currentUser) return;
    await commitSnapshot((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id ? { ...n, isRead: true } : n
      ),
    }));
  }, [commitSnapshot, currentUser]);

  const submitSupportTicket = useCallback<
    DemoPlatformContextValue["submitSupportTicket"]
  >(
    async ({ category, subject, message }) => {
      if (!currentUser) {
        return { ok: false, error: "Please sign in first." };
      }
      if (!subject.trim() || !message.trim()) {
        return { ok: false, error: "Enter both a subject and a message." };
      }
      const now = new Date().toISOString();
      const reference = `TKT-${Math.floor(10000 + Math.random() * 89999)}`;
      const ticket: DemoSupportTicketRecord = {
        id: `tkt-${Date.now()}`,
        reference,
        userId: currentUser.id,
        userEmail: currentUser.email,
        category,
        subject: subject.trim(),
        message: message.trim(),
        status: "OPEN",
        createdAt: now,
        resolvedAt: null,
      };
      await commitSnapshot((prev) => ({
        ...prev,
        supportTickets: [ticket, ...(prev.supportTickets ?? [])],
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            userId: currentUser.id,
            title: `Support Ticket Opened (${reference})`,
            body: `Your request "${subject.trim()}" is queued in the Help & Support desk.`,
            channel: "IN_APP",
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: currentUser.id,
            actorEmail: currentUser.email,
            actorRole: currentUser.role,
            action: "SUPPORT_TICKET_OPENED",
            description: `Opened demo support ticket ${reference}: ${subject.trim()}`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));
      return { ok: true, data: { reference } };
    },
    [commitSnapshot, currentUser]
  );

  // ADMIN RBAC ACTIONS
  const adminCreateDemoUser = useCallback<
    DemoPlatformContextValue["adminCreateDemoUser"]
  >(
    async (input) => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Administrator role required." };
      }
      const email = input.email.trim().toLowerCase();
      if (snapshotRef.current.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: "An account with this email already exists." };
      }
      const pwdCheck = passwordStrengthSchema.safeParse(input.password);
      if (!pwdCheck.success) {
        return {
          ok: false,
          error: pwdCheck.error.issues[0]?.message ?? "Password too weak.",
        };
      }

      const now = new Date().toISOString();
      const userId = `demo-usr-${Date.now()}`;
      const walletNumber = `WLT-USD-${Math.floor(100000 + Math.random() * 900000)}`;
      const balance = Math.max(0, Number(input.initialBalanceUsd) || 0);

      const newUser: DemoUserRecord = {
        id: userId,
        fullName: input.fullName.trim(),
        email,
        phone: input.phone.trim() || "+971 50 000 0000",
        country: input.country.toUpperCase() || "AE",
        passwordHash: createDemoPasswordHash(input.password),
        role: input.role,
        accountStatus: "ACTIVE",
        emailVerified: true,
        createdAt: now,
        updatedAt: now,
      };

      const newCard: DemoVirtualCardRecord = {
        id: `crd-${Date.now()}`,
        userId,
        walletId: `wlt-${Date.now()}`,
        holderName: newUser.fullName.toUpperCase().slice(0, 26),
        lastFour: String(Math.floor(4000 + Math.random() * 5999)),
        expiry: "12/29",
        isFrozen: false,
        monthlyLimitUsd: 15000,
        spentThisMonthUsd: 0,
        updatedAt: now,
      };

      await commitSnapshot((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        profiles: [
          {
            userId,
            dateOfBirth: null,
            address: "",
            city: "",
            country: newUser.country,
            postalCode: "",
            updatedAt: now,
          },
          ...prev.profiles,
        ],
        wallets: [
          {
            id: newCard.walletId,
            userId,
            walletNumber,
            currency: "USD",
            demoBalance: balance,
            updatedAt: now,
          },
          ...prev.wallets,
        ],
        virtualCards: [newCard, ...(prev.virtualCards ?? [])],
        kycApplications: [
          {
            id: `kyc-${Date.now()}`,
            userId,
            documentType: null,
            documentNumberMasked: null,
            idFileName: null,
            proofOfAddressFileName: null,
            verificationStatus: "NOT_SUBMITTED",
            submissionDate: null,
            reviewDate: null,
            rejectionReason: null,
            updatedAt: now,
          },
          ...prev.kycApplications,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId,
            actorEmail: currentUser.email,
            actorRole: "ADMIN",
            action: "ADMIN_CREATED_USER",
            description: `Admin created ${email} (${input.role}) with $${balance.toFixed(2)} USD demo balance.`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      return { ok: true, data: { user: newUser } };
    },
    [commitSnapshot, currentUser]
  );

  const adminSetAccountStatus = useCallback<
    DemoPlatformContextValue["adminSetAccountStatus"]
  >(
    async ({ userId, accountStatus }) => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Administrator role required." };
      }
      if (userId === currentUser.id && accountStatus === "SUSPENDED") {
        return {
          ok: false,
          error: "Administrators cannot suspend their own active session.",
        };
      }

      const target = snapshotRef.current.users.find((u) => u.id === userId);
      if (!target) {
        return { ok: false, error: "Target user not found." };
      }

      const now = new Date().toISOString();
      await commitSnapshot((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId ? { ...u, accountStatus, updatedAt: now } : u
        ),
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            userId,
            title: `Account Status Updated: ${accountStatus.replace(/_/g, " ")}`,
            body: `An administrator set your demo account standing to ${accountStatus}.`,
            channel: "COMPLIANCE",
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId,
            actorEmail: currentUser.email,
            actorRole: "ADMIN",
            action: `ADMIN_ACCOUNT_${accountStatus}`,
            description: `Admin (${currentUser.email}) updated ${target.email} status to ${accountStatus}.`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      pushToast({
        tone: accountStatus === "SUSPENDED" ? "warning" : "success",
        title: "Account Status Updated",
        message: `${target.fullName} set to ${accountStatus}.`,
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const adminReviewKyc = useCallback<
    DemoPlatformContextValue["adminReviewKyc"]
  >(
    async ({ userId, decision, rejectionReason }) => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Administrator role required." };
      }
      if (decision === "REJECTED" && !rejectionReason?.trim()) {
        return {
          ok: false,
          error: "Please enter a clear rejection reason.",
        };
      }

      const target = snapshotRef.current.users.find((u) => u.id === userId);
      if (!target) {
        return { ok: false, error: "Target user not found." };
      }

      const now = new Date().toISOString();
      const reasonText =
        decision === "REJECTED" ? rejectionReason?.trim() ?? null : null;

      await commitSnapshot((prev) => {
        const existing = prev.kycApplications.find((k) => k.userId === userId);
        const updatedKyc: DemoKycRecord = {
          id: existing?.id ?? `kyc-${Date.now()}`,
          userId,
          documentType: existing?.documentType ?? "Demo Identity Document",
          documentNumberMasked: existing?.documentNumberMasked ?? "DEMO-****-01",
          idFileName: existing?.idFileName ?? "identity-review-demo.pdf",
          proofOfAddressFileName:
            existing?.proofOfAddressFileName ?? "address-review-demo.pdf",
          verificationStatus: decision,
          submissionDate: existing?.submissionDate ?? now,
          reviewDate: now,
          rejectionReason: reasonText,
          updatedAt: now,
        };

        return {
          ...prev,
          kycApplications: [
            updatedKyc,
            ...prev.kycApplications.filter((k) => k.userId !== userId),
          ],
          users:
            decision === "APPROVED"
              ? prev.users.map((u) =>
                  u.id === userId && u.accountStatus === "PENDING_VERIFICATION"
                    ? { ...u, accountStatus: "ACTIVE", updatedAt: now }
                    : u
                )
              : prev.users,
          notifications: [
            {
              id: `ntf-${Date.now()}`,
              userId,
              title:
                decision === "APPROVED"
                  ? "KYC Approved & Account Activated"
                  : "KYC Application Rejected",
              body:
                decision === "APPROVED"
                  ? "Compliance approved your KYC submission and activated your demo account."
                  : `Compliance rejected your KYC submission: ${reasonText}`,
              channel: "COMPLIANCE",
              isRead: false,
              createdAt: now,
            },
            ...prev.notifications,
          ],
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              userId,
              actorEmail: currentUser.email,
              actorRole: "ADMIN",
              action: `ADMIN_KYC_${decision}`,
              description: `Admin (${currentUser.email}) marked ${target.email} KYC as ${decision}${
                reasonText ? `: ${reasonText}` : "."
              }`,
              createdAt: now,
            },
            ...prev.auditLogs,
          ],
        };
      });

      pushToast({
        tone: decision === "APPROVED" ? "success" : "warning",
        title: `KYC ${decision}`,
        message: `${target.fullName} compliance status saved.`,
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const adminReviewCryptoActivation = useCallback<
    DemoPlatformContextValue["adminReviewCryptoActivation"]
  >(
    async ({ submissionId, decision, note }) => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Administrator role required." };
      }

      const targetSub = snapshotRef.current.cryptoSubmissions.find(
        (s) => s.id === submissionId
      );
      if (!targetSub) {
        return { ok: false, error: "Crypto activation submission not found." };
      }

      const now = new Date().toISOString();
      await commitSnapshot((prev) => ({
        ...prev,
        cryptoSubmissions: prev.cryptoSubmissions.map((s) =>
          s.id === submissionId
            ? { ...s, status: decision, reviewerNote: note, reviewedAt: now }
            : s
        ),
        users:
          decision === "ACTIVATED"
            ? prev.users.map((u) =>
                u.id === targetSub.userId &&
                u.accountStatus === "PENDING_VERIFICATION"
                  ? { ...u, accountStatus: "ACTIVE", updatedAt: now }
                  : u
              )
            : prev.users,
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            userId: targetSub.userId,
            title:
              decision === "ACTIVATED"
                ? `Crypto Activation Approved (${targetSub.tokenSymbol})`
                : `Crypto Activation Rejected (${targetSub.tokenSymbol})`,
            body:
              decision === "ACTIVATED"
                ? `Manual Tx review completed for ${targetSub.tokenSymbol} (${targetSub.network}).`
                : `Manual verification declined: ${note || "Tx reference mismatch"}.`,
            channel: "COMPLIANCE",
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: targetSub.userId,
            actorEmail: currentUser.email,
            actorRole: "ADMIN",
            action: `ADMIN_CRYPTO_${decision}`,
            description: `Admin reviewed ${targetSub.tokenSymbol} (${targetSub.network}) hash ${targetSub.txHash.slice(0, 16)}... as ${decision}.`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      pushToast({
        tone: decision === "ACTIVATED" ? "success" : "warning",
        title: `Crypto Payment ${decision}`,
        message: `${targetSub.tokenSymbol} (${targetSub.network}) marked ${decision}.`,
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const adminAdjustUsdBalance = useCallback<
    DemoPlatformContextValue["adminAdjustUsdBalance"]
  >(
    async ({ userId, deltaUsd, reason }) => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Administrator role required." };
      }
      if (!Number.isFinite(deltaUsd) || deltaUsd === 0) {
        return { ok: false, error: "Enter a non-zero USD adjustment amount." };
      }
      if (!reason.trim()) {
        return { ok: false, error: "Audit reason is mandatory." };
      }

      const targetUser = snapshotRef.current.users.find((u) => u.id === userId);
      const targetWallet = snapshotRef.current.wallets.find(
        (w) => w.userId === userId
      );
      if (!targetUser || !targetWallet) {
        return { ok: false, error: "User wallet not found." };
      }

      const nextBalance = Number((targetWallet.demoBalance + deltaUsd).toFixed(2));
      if (nextBalance < 0) {
        return {
          ok: false,
          error: "Adjustment blocked: resulting wallet balance cannot be negative.",
        };
      }

      const now = new Date().toISOString();
      const ref = `DEMO-ADJ-${Math.floor(100000 + Math.random() * 900000)}`;

      await commitSnapshot((prev) => ({
        ...prev,
        wallets: prev.wallets.map((w) =>
          w.id === targetWallet.id
            ? { ...w, demoBalance: nextBalance, updatedAt: now }
            : w
        ),
        transactions: [
          {
            id: `txn-adj-${Date.now()}`,
            userId,
            transactionType: "ADMIN_ADJUSTMENT",
            amount: deltaUsd,
            currency: "USD",
            status: "SETTLED",
            reference: ref,
            counterpartyName: currentUser.fullName,
            counterpartyWalletNumber: "WLT-ADMIN-GOVERNANCE",
            description: `Admin Demo Adjustment: ${reason.trim()}`,
            createdAt: now,
          },
          ...prev.transactions,
        ],
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            userId,
            title: `Wallet Balance Adjusted (${deltaUsd >= 0 ? "+" : ""}$${deltaUsd.toFixed(2)} USD)`,
            body: `Administrator applied audited adjustment ${ref}: ${reason.trim()}`,
            channel: "IN_APP",
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId,
            actorEmail: currentUser.email,
            actorRole: "ADMIN",
            action: "ADMIN_BALANCE_ADJUSTED",
            description: `Adjusted ${targetUser.email} by ${
              deltaUsd >= 0 ? "+" : ""
            }$${deltaUsd.toFixed(2)} USD (${reason.trim()}).`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      pushToast({
        tone: "success",
        title: "Balance Adjusted",
        message: `${targetUser.fullName}: ${deltaUsd >= 0 ? "+" : "-"}$${Math.abs(deltaUsd).toFixed(2)} USD.`,
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const adminToggleCryptoTicker = useCallback<
    DemoPlatformContextValue["adminToggleCryptoTicker"]
  >(
    async (ticker) => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Administrator role required." };
      }
      const now = new Date().toISOString();
      await commitSnapshot((prev) => {
        const current = new Set(prev.disabledTickers ?? []);
        const wasDisabled = current.has(ticker);
        if (wasDisabled) current.delete(ticker);
        else current.add(ticker);
        return {
          ...prev,
          disabledTickers: [...current],
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              userId: currentUser.id,
              actorEmail: currentUser.email,
              actorRole: "ADMIN",
              action: wasDisabled ? "ADMIN_CRYPTO_ENABLED" : "ADMIN_CRYPTO_PAUSED",
              description: `Admin ${wasDisabled ? "enabled" : "paused"} cryptocurrency ${ticker}.`,
              createdAt: now,
            },
            ...prev.auditLogs,
          ],
        };
      });
      pushToast({
        tone: "info",
        title: `Asset Updated (${ticker})`,
        message: `Cryptocurrency availability persisted in IndexedDB.`,
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const adminToggleCryptoRoute = useCallback<
    DemoPlatformContextValue["adminToggleCryptoRoute"]
  >(
    async (routeId) => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Administrator role required." };
      }
      const now = new Date().toISOString();
      await commitSnapshot((prev) => {
        const current = new Set(prev.disabledRouteIds ?? []);
        const wasDisabled = current.has(routeId);
        if (wasDisabled) current.delete(routeId);
        else current.add(routeId);
        return {
          ...prev,
          disabledRouteIds: [...current],
          auditLogs: [
            {
              id: `aud-${Date.now()}`,
              userId: currentUser.id,
              actorEmail: currentUser.email,
              actorRole: "ADMIN",
              action: wasDisabled ? "ADMIN_NETWORK_ENABLED" : "ADMIN_NETWORK_PAUSED",
              description: `Admin ${wasDisabled ? "enabled" : "paused"} network route ${routeId}.`,
              createdAt: now,
            },
            ...prev.auditLogs,
          ],
        };
      });
      pushToast({
        tone: "info",
        title: "Network Route Toggled",
        message: `Checkout availability updated cleanly.`,
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const adminAddCryptoRoute = useCallback<
    DemoPlatformContextValue["adminAddCryptoRoute"]
  >(
    async ({ tokenSymbol, networkId, address, minActivationUsd }) => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Administrator role required." };
      }
      if (!address.trim() || address.trim().length < 12) {
        return { ok: false, error: "Enter a sandbox address of at least 12 characters." };
      }
      const asset = CRYPTO_ASSETS.find((a) => a.ticker === tokenSymbol);
      const net = BLOCKCHAIN_NETWORKS[networkId];
      if (!asset || !net) {
        return { ok: false, error: "Invalid token or network selection." };
      }
      const now = new Date().toISOString();
      const customRoute: CryptoPaymentRoute = {
        id: `custom-${tokenSymbol.toLowerCase()}-${networkId}-${Date.now()}`,
        tokenSymbol,
        tokenName: asset.name,
        networkId,
        network: net.displayLabel,
        standard: net.standard,
        address: address.trim(),
        label: `${asset.name} (${tokenSymbol}) · ${net.displayLabel} (CUSTOM SANDBOX)`,
        minActivationUsd: Math.max(50, Number(minActivationUsd) || 250),
        confirmationTime: net.confirmationNote,
        isActive: true,
      };
      await commitSnapshot((prev) => ({
        ...prev,
        customCryptoRoutes: [customRoute, ...(prev.customCryptoRoutes ?? [])],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: currentUser.id,
            actorEmail: currentUser.email,
            actorRole: "ADMIN",
            action: "ADMIN_NETWORK_ROUTE_ADDED",
            description: `Added custom sandbox route ${tokenSymbol} on ${net.displayLabel}.`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast({
        tone: "success",
        title: "Custom Sandbox Route Added",
        message: `${tokenSymbol} on ${net.displayLabel} added to checkout.`,
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const adminBroadcastNotification = useCallback<
    DemoPlatformContextValue["adminBroadcastNotification"]
  >(
    async ({ targetUserId, title, body, channel }) => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Administrator role required." };
      }
      if (!title.trim() || !body.trim()) {
        return { ok: false, error: "Notification title and message are required." };
      }
      const now = new Date().toISOString();
      const targets =
        targetUserId === "ALL"
          ? snapshotRef.current.users.filter((u) => u.role === "USER")
          : snapshotRef.current.users.filter((u) => u.id === targetUserId);
      if (targets.length === 0) {
        return { ok: false, error: "No matching recipient user found." };
      }

      const newItems: DemoNotificationRecord[] = targets.map((t, idx) => ({
        id: `ntf-bcast-${Date.now()}-${idx}`,
        userId: t.id,
        title: title.trim(),
        body: body.trim(),
        channel,
        isRead: false,
        createdAt: now,
      }));

      await commitSnapshot((prev) => ({
        ...prev,
        notifications: [...newItems, ...prev.notifications],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: currentUser.id,
            actorEmail: currentUser.email,
            actorRole: "ADMIN",
            action: "ADMIN_NOTIFICATION_SENT",
            description: `Sent "${title.trim()}" via ${channel} to ${
              targetUserId === "ALL" ? `all ${targets.length} users` : targets[0].email
            }.`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));

      return { ok: true, data: { count: newItems.length } };
    },
    [commitSnapshot, currentUser]
  );

  const adminResolveSupportTicket = useCallback<
    DemoPlatformContextValue["adminResolveSupportTicket"]
  >(
    async (ticketId) => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Administrator role required." };
      }
      const ticket = (snapshotRef.current.supportTickets ?? []).find(
        (t) => t.id === ticketId
      );
      if (!ticket) return { ok: false, error: "Ticket not found." };
      const now = new Date().toISOString();
      await commitSnapshot((prev) => ({
        ...prev,
        supportTickets: (prev.supportTickets ?? []).map((t) =>
          t.id === ticketId ? { ...t, status: "RESOLVED", resolvedAt: now } : t
        ),
        notifications: [
          {
            id: `ntf-${Date.now()}`,
            userId: ticket.userId,
            title: `Support Ticket Resolved (${ticket.reference})`,
            body: `Your support inquiry "${ticket.subject}" has been marked Resolved by Admin.`,
            channel: "IN_APP",
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: ticket.userId,
            actorEmail: currentUser.email,
            actorRole: "ADMIN",
            action: "ADMIN_TICKET_RESOLVED",
            description: `Resolved support ticket ${ticket.reference}.`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast({
        tone: "success",
        title: `Ticket Resolved (${ticket.reference})`,
        message: "Member notified via in-app notification.",
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const adminUpdatePlatformSettings = useCallback<
    DemoPlatformContextValue["adminUpdatePlatformSettings"]
  >(
    async (partial) => {
      if (!currentUser || currentUser.role !== "ADMIN") {
        return { ok: false, error: "Administrator role required." };
      }
      const now = new Date().toISOString();
      await commitSnapshot((prev) => ({
        ...prev,
        platformSettings: {
          ...prev.platformSettings,
          ...partial,
        },
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: currentUser.id,
            actorEmail: currentUser.email,
            actorRole: "ADMIN",
            action: "ADMIN_SETTINGS_UPDATED",
            description: "Updated Platform Settings in IndexedDB.",
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      }));
      pushToast({
        tone: "success",
        title: "Platform Settings Saved",
        message: "Global demo configuration updated in IndexedDB.",
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, pushToast]
  );

  const setLanguage = useCallback<DemoPlatformContextValue["setLanguage"]>(
    async (lang) => {
      await commitSnapshot((prev) => ({
        ...prev,
        preferences: {
          language: lang,
          timezone: prev.preferences?.timezone ?? "Asia/Dubai",
        },
      }));
      pushToast({
        tone: "info",
        title: lang === "ar" ? "تم التبديل إلى العربية (RTL)" : "Switched to English (LTR)",
        message:
          lang === "ar"
            ? "تم تفعيل الواجهة العربية واتجاه اليمين إلى اليسار للعرض."
            : "English international layout active.",
      });
    },
    [commitSnapshot, pushToast]
  );

  const setTimezone = useCallback<DemoPlatformContextValue["setTimezone"]>(
    async (tz) => {
      await commitSnapshot((prev) => ({
        ...prev,
        preferences: {
          language: prev.preferences?.language ?? "en",
          timezone: tz,
        },
      }));
      pushToast({
        tone: "info",
        title: "Timezone Updated",
        message: `All demo ledger timestamps now format in ${tz}.`,
      });
    },
    [commitSnapshot, pushToast]
  );

  const formatTimestamp = useCallback(
    (isoString: string) => formatDemoDateTime(isoString, timezone, language),
    [timezone, language]
  );

  const toggleVirtualCardFreeze = useCallback<
    DemoPlatformContextValue["toggleVirtualCardFreeze"]
  >(async () => {
    if (!currentUser || !currentWallet) {
      return { ok: false, error: "Please sign in first." };
    }
    const existing = (snapshotRef.current.virtualCards ?? []).find(
      (c) => c.userId === currentUser.id
    );
    const nextFrozen = !(existing?.isFrozen ?? false);
    const now = new Date().toISOString();

    await commitSnapshot((prev) => {
      const cards = prev.virtualCards ?? [];
      const found = cards.find((c) => c.userId === currentUser.id);
      const updatedCard: DemoVirtualCardRecord = found
        ? { ...found, isFrozen: nextFrozen, updatedAt: now }
        : {
            id: `crd-${Date.now()}`,
            userId: currentUser.id,
            walletId: currentWallet.id,
            holderName: currentUser.fullName.toUpperCase().slice(0, 26),
            lastFour: "4280",
            expiry: "12/29",
            isFrozen: nextFrozen,
            monthlyLimitUsd: 15000,
            spentThisMonthUsd: 0,
            updatedAt: now,
          };
      return {
        ...prev,
        virtualCards: [updatedCard, ...cards.filter((c) => c.userId !== currentUser.id)],
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            userId: currentUser.id,
            actorEmail: currentUser.email,
            actorRole: currentUser.role,
            action: nextFrozen ? "VIRTUAL_CARD_FROZEN" : "VIRTUAL_CARD_UNFROZEN",
            description: `User ${nextFrozen ? "froze" : "unfroze"} demo virtual USD card **** ${updatedCard.lastFour}.`,
            createdAt: now,
          },
          ...prev.auditLogs,
        ],
      };
    });

    pushToast({
      tone: nextFrozen ? "warning" : "success",
      title: nextFrozen ? "Demo Card Frozen" : "Demo Card Active",
      message: `Virtual USD card ending in ${existing?.lastFour ?? "4280"} is now ${
        nextFrozen ? "temporarily frozen" : "active for demo spend"
      }.`,
    });
    return { ok: true, data: { isFrozen: nextFrozen } };
  }, [commitSnapshot, currentUser, currentWallet, pushToast]);

  const updateVirtualCardLimit = useCallback<
    DemoPlatformContextValue["updateVirtualCardLimit"]
  >(
    async (monthlyLimitUsd) => {
      if (!currentUser || !currentWallet) {
        return { ok: false, error: "Please sign in first." };
      }
      const clean = Math.max(1000, Math.min(50000, Math.round(monthlyLimitUsd)));
      const now = new Date().toISOString();

      await commitSnapshot((prev) => {
        const cards = prev.virtualCards ?? [];
        const found = cards.find((c) => c.userId === currentUser.id);
        const updatedCard: DemoVirtualCardRecord = found
          ? { ...found, monthlyLimitUsd: clean, updatedAt: now }
          : {
              id: `crd-${Date.now()}`,
              userId: currentUser.id,
              walletId: currentWallet.id,
              holderName: currentUser.fullName.toUpperCase().slice(0, 26),
              lastFour: "4280",
              expiry: "12/29",
              isFrozen: false,
              monthlyLimitUsd: clean,
              spentThisMonthUsd: 0,
              updatedAt: now,
            };
        return {
          ...prev,
          virtualCards: [updatedCard, ...cards.filter((c) => c.userId !== currentUser.id)],
        };
      });

      pushToast({
        tone: "success",
        title: "Card Limit Saved",
        message: `Monthly virtual card cap updated to $${clean.toLocaleString()} USD.`,
      });
      return { ok: true };
    },
    [commitSnapshot, currentUser, currentWallet, pushToast]
  );

  const resetDemoDatabase = useCallback(async () => {
    const fresh = await demoRepository.resetToSeed();
    snapshotRef.current = fresh;
    setSnapshot(fresh);
  }, []);

  const value: DemoPlatformContextValue = {
    hydrated,
    displayCurrency,
    setDisplayCurrency,
    language,
    setLanguage,
    timezone,
    setTimezone,
    i18n,
    formatTimestamp,
    snapshot,
    allPaymentRoutes,
    activePaymentRoutes,
    activeCryptoAssets,
    currentUser,
    currentProfile,
    currentWallet,
    currentVirtualCard,
    currentKyc,
    currentTransactions,
    currentCryptoSubmissions,
    currentNotifications,
    currentSupportTickets,
    unreadNotificationCount,
    toasts,
    pushToast,
    dismissToast,
    registerUser,
    verifyEmailToken,
    resendVerification,
    loginUser,
    logoutUser,
    requestPasswordReset,
    resetPasswordWithToken,
    updateProfile,
    changeDemoPassword,
    demoTopUpUsd,
    submitKycApplication,
    submitCryptoPayment,
    executeWalletTransfer,
    markNotificationRead,
    markNotificationsRead,
    toggleVirtualCardFreeze,
    updateVirtualCardLimit,
    submitSupportTicket,
    adminCreateDemoUser,
    adminSetAccountStatus,
    adminReviewKyc,
    adminReviewCryptoActivation,
    adminAdjustUsdBalance,
    adminToggleCryptoTicker,
    adminToggleCryptoRoute,
    adminAddCryptoRoute,
    adminBroadcastNotification,
    adminResolveSupportTicket,
    adminUpdatePlatformSettings,
    resetDemoDatabase,
    activeUser: {
      walletId: currentWallet?.walletNumber ?? "WLT-USD-DEMO",
      fullName: currentUser?.fullName ?? "Demo Visitor",
    },
  };

  return (
    <MotionConfig reducedMotion="user">
      <DemoPlatformContext.Provider value={value}>
        {children}
        <CommandSpotlight />
        <ToastViewport toasts={toasts} onDismiss={dismissToast} />
      </DemoPlatformContext.Provider>
    </MotionConfig>
  );
}

export function useDemoPlatform() {
  const ctx = useContext(DemoPlatformContext);
  if (!ctx) {
    throw new Error("useDemoPlatform must be used inside PrototypeProvider.");
  }
  return ctx;
}

export function usePrototypeState() {
  return useDemoPlatform();
}
