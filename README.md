# Vaultline — International Fintech Wallet Platform (Zero-Config Stage 2 Demo)

Welcome! This project is configured as a **100% Zero-Configuration Client Demonstration** running locally on **`http://localhost:3006`**.

You do **not** need to install PostgreSQL, configure `.env` secrets, set up email servers, or connect external payment gateways to run and demonstrate the entire platform to your client.

> **Important Demo & Security Notice:**
> - All balances, transactions, cryptocurrency prices, QR codes, and payment references are **simulated DEMO data**.
> - Authentication and role checks (`USER` vs `ADMIN`) run against browser **IndexedDB** (`vaultline_demo_db` with automatic `localStorage` backup) strictly for demonstration purposes—browser storage is never treated as production security.
> - Storage is abstracted behind `IDemoRepository` ([src/lib/repositories/demo-repository.ts](file:///d:/Projects/UAE/international-membership-platform/src/lib/repositories/demo-repository.ts)) alongside a ready-to-swap PostgreSQL/Prisma schema in `prisma/` when migrating toward production.

---

## 1. Quick Start (2 Commands Only)

1. Make sure **Node.js (v20+)** is installed.
2. Open your terminal inside the project directory and run:
   ```bash
   npm install
   npm run dev
   ```
3. Open **`http://localhost:3006`** in your browser.

---

## 2. Demo Login Accounts (Pre-Seeded Automatically)

On first launch, browser IndexedDB initializes automatically with these demonstration accounts:

| Role | Email | Password | Portal |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@demo.com` | `AdminDemo@123` | `/admin` (Users, KYC, Crypto Hashes, Transactions, Stats) |
| **Standard User** | `user@demo.com` | `UserDemo@123` | `/dashboard` (USD Balance, Profile, Wallet, KYC & 20 Cryptos) |

You can also register **brand-new accounts** via `/register`, or click **Reset Demo Data** on `/login` or `/admin` anytime to start a clean client presentation.

---

## 3. All 7+ Functional Pages

- **`/` (Home):** Premium fintech landing showcase + interactive **20-Asset Cryptocurrency Selector**, sample DEMO QR code checkout, and **8 Wallet Providers** showcase (**MetaMask**, **Trust Wallet**, **Binance Wallet**, **Coinbase Wallet**, **Phantom**, **Ledger**, **Trezor**, **Exodus**).
- **`/register`:** Full registration with country flags, dial code selector, strong password indicator, duplicate email check, and optional simulated email verification link.
- **`/login` (`/forgot-password`, `/reset-password`, `/verify-email`):** IndexedDB demo login, one-click Admin/User demo sign-in buttons, role redirects, password reset simulation, and error feedback.
- **`/dashboard`:** Protected user dashboard with demo USD wallet balance, display-only conversion (`AED`, `SAR`, `QAR`, `INR`, `PKR`), verification status badges, notifications, balance trend chart, transaction history, and persistent profile editor.
- **`/wallet`:** Protected USD wallet with internal double-entry demo transfers (prevents negative balances and duplicate transfers) persisted directly to IndexedDB.
- **`/kyc`:** Protected demo KYC submission (`Passport`, `Emirates ID`, `National ID` + document names) + full **20-Cryptocurrency Simulated Payment Interface** with network separation (`USDT TRC-20` vs `ERC-20` vs `BEP-20`), sample QR codes, and transaction reference submission.
- **`/admin`:** Protected Administrator Governance Console (`ADMIN` role only; `USER` accounts are blocked back to `/dashboard`): search/filter users, inspect full user profiles, approve/reject KYC applications with reasons, approve/reject crypto payment references, activate/suspend accounts, adjust demo USD balances, inspect transactions, audit logs, and platform statistics.

---

## 4. Complete Client Demo & Persistence Test Checklist

Follow this sequence to verify every Stage 2 requirement end-to-end:

1. **Open Website:** Launch `http://localhost:3006/` — inspect the Home page, currency converter, and 20-cryptocurrency interactive payment panel + 8 supported wallets.
2. **Register New User:** Go to `/register` -> create a brand-new user account (with strong password and Terms checked).
3. **Log In & Access Dashboard:** Sign in on `/login` with the new account -> inspect starter `$250.00 USD` demo balance, `PENDING_VERIFICATION` standing, and currency switcher (`AED`, `SAR`, `QAR`, `INR`, `PKR`).
4. **Update Profile:** Edit City, Address, and Postal Code on `/dashboard` -> click **Save Profile Changes**.
5. **Submit Demo KYC & Crypto Activation:** Go to `/kyc` -> submit KYC document info, then select any of the 20 cryptocurrencies (e.g., Tether `USDT` on `TRON (TRC-20)`), click **Generate Demo Hash**, and click **Submit for Verification (DEMO)**.
6. **Log Out & Test RBAC:** Sign in as `user@demo.com` (`USER`) and try opening `/admin` -> blocked to `/dashboard?error=admin_required`. Then click **Logout**.
7. **Admin Review & Approval:** Sign in with **`admin@demo.com` / `AdminDemo@123`** -> open `/admin`:
   - Search for the newly registered user -> click **Profile** to inspect their saved City/Address.
   - Open **KYC Queue** -> click **Approve KYC & Activate** (or test **Reject with Reason**).
   - Open **Crypto & Wallets** -> approve their submitted crypto payment reference.
   - Inspect **Transactions**, KPI stats, and **Audit Logs**.
8. **Verify User Status & Browser Refresh Persistence:** Logout, log back in as the newly registered user -> confirm Account Status is **`ACTIVE`** and KYC Status is **`APPROVED`** -> **press `F5` (hard browser refresh)** -> confirm all demo records, profile edits, transactions, and approvals remain persisted!

---

## 5. Next Stage (On Hold Until Approval)

Stage 3 (full backend KYC storage / further production integrations) will not begin until you approve Stage 2.
