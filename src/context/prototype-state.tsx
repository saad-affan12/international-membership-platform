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
import { SANDBOX_CRYPTO_PAYMENT_ROUTES, type WalletProviderId } from "@/data/crypto-catalog";
import {
  createInitialDemoSeed,
  type DemoAccountStatus,
  type DemoAuditLogRecord,
  type DemoCryptoSubmissionRecord,
  type DemoDatabaseSnapshot,
  type DemoKycRecord,
  type DemoNotificationRecord,
  type DemoProfileRecord,
  type DemoTransactionRecord,
  type DemoUserRecord,
  type DemoWalletRecord,
} from "@/lib/repositories/demo-repository";
import { demoRepository } from "@/lib/storage/indexeddb-demo-store";
import {
  createDemoPasswordHash,
  verifyDemoPasswordHash,
} from "@/lib/security/demo-digest";
import {
  forgotPasswordInputSchema,
  loginInputSchema,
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
  snapshot: DemoDatabaseSnapshot;

  // Active Demo Authenticated User Views
  currentUser: DemoUserRecord | null;
  currentProfile: DemoProfileRecord | null;
  currentWallet: DemoWalletRecord | null;
  currentKyc: DemoKycRecord | null;
  currentTransactions: DemoTransactionRecord[];
  currentCryptoSubmissions: DemoCryptoSubmissionRecord[];
  currentNotifications: DemoNotificationRecord[];

  // Auth Actions (IndexedDB Persisted, Demo-Only)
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

  // Member Actions (IndexedDB Persisted)
  updateProfile: (input: {
    fullName: string;
    phone: string;
    dateOfBirth?: string | null;
    address?: string;
    city?: string;
    country: string;
    postalCode?: string;
  }) => Promise<ActionResult>;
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
  markNotificationsRead: () => Promise<void>;

  // Admin RBAC Actions (IndexedDB Persisted)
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
  resetDemoDatabase: () => Promise<void>;

  // Backwards-compatible Stage 1 alias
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
  const [snapshot, setSnapshot] = useState<DemoDatabaseSnapshot>(() =>
    createInitialDemoSeed()
  );
  const snapshotRef = useRef<DemoDatabaseSnapshot>(snapshot);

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

  // Derive active session user cleanly (invalidate if expired or SUSPENDED)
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

  const registerUser = useCallback<DemoPlatformContextValue["registerUser"]>(
    async (input) => {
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
        body: "Your demo USD wallet ($250.00 starter grant) is ready. Complete your profile and KYC submission anytime.",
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

      await commitSnapshot((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        profiles: [newProfile, ...prev.profiles],
        wallets: [newWallet, ...prev.wallets],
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

      return { ok: true };
    },
    [commitSnapshot, currentUser]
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
              body: `${input.documentType} (${masked}) queued for Administrator Review in /admin.`,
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

      return { ok: true };
    },
    [commitSnapshot, currentUser]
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
      const route = SANDBOX_CRYPTO_PAYMENT_ROUTES.find(
        (r) => r.id === input.routeId
      );
      if (!route) {
        return { ok: false, error: "Selected cryptocurrency network route not found." };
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
            body: `${input.cryptoUnits} on ${route.network} submitted for manual DEMO review.`,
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

      return { ok: true, data: { submission } };
    },
    [commitSnapshot, currentUser]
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

      return { ok: true, data: { reference: baseRef } };
    },
    [commitSnapshot, currentUser, currentWallet]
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

      return { ok: true };
    },
    [commitSnapshot, currentUser]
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

      return { ok: true };
    },
    [commitSnapshot, currentUser]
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

      return { ok: true };
    },
    [commitSnapshot, currentUser]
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

      return { ok: true };
    },
    [commitSnapshot, currentUser]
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
    snapshot,
    currentUser,
    currentProfile,
    currentWallet,
    currentKyc,
    currentTransactions,
    currentCryptoSubmissions,
    currentNotifications,
    registerUser,
    verifyEmailToken,
    resendVerification,
    loginUser,
    logoutUser,
    requestPasswordReset,
    resetPasswordWithToken,
    updateProfile,
    submitKycApplication,
    submitCryptoPayment,
    executeWalletTransfer,
    markNotificationsRead,
    adminSetAccountStatus,
    adminReviewKyc,
    adminReviewCryptoActivation,
    adminAdjustUsdBalance,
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
