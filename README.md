# Vaultline — International Fintech Wallet Platform (Zero-Config Stage 2 Demo)

Welcome! This project is configured as a **100% Zero-Configuration Client Demonstration** running locally on **`http://localhost:3006`**.

You do **not** need to install PostgreSQL, configure `.env` secrets, set up email servers, or connect external payment gateways to run and demonstrate the entire platform to your client.

> **Important Demo & Security Notice:**
> - All balances, transactions, cryptocurrency prices, QR codes, and payment references are **simulated DEMO data**.
> - Client-side authentication, session cookies/markers, and strict role-based UI routing (`USER` vs `ADMIN`) run against browser **IndexedDB** (`vaultline_demo_db` with automatic `localStorage` backup) strictly for demonstration purposes — browser storage is never treated as production security.
> - Storage is abstracted behind `IDemoRepository` ([src/lib/repositories/demo-repository.ts](file:///d:/Projects/UAE/international-membership-platform/src/lib/repositories/demo-repository.ts)) alongside a ready-to-swap PostgreSQL/Prisma schema in `prisma/` when migrating toward production.

---

## 1. Deploy to Vercel in 2 Minutes (Zero Environment Variables Required)

Because this client demonstration persists everything cleanly in browser **IndexedDB** (`vaultline_demo_db`) without requiring PostgreSQL or third-party API secrets, deploying to Vercel takes four clicks:

1. Go to **[vercel.com/new](https://vercel.com/new)** and sign in with GitHub.
2. Import **`saad-affan12/international-membership-platform`**.
3. Leave all Build & Environment Variable settings at defaults (`Framework Preset: Next.js`, `npm install`, `npm run build` runs `prisma generate && next build` cleanly).
4. Click **Deploy** — once ready, share your `https://...vercel.app` link directly with your client!

---

## 2. Quick Start Locally (2 Commands Only)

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

| Role | Email | Password | Portal Redirect |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@demo.com` | `AdminDemo@123` | `/admin` (Dark Navy Admin Governance Suite) |
| **Standard User** | `user@demo.com` | `UserDemo@123` | `/dashboard` (Clean Fintech Customer Portal) |

You can also register **brand-new accounts** via `/register`, or click **Reset Demo Data** on `/login` or `/admin/settings` anytime to start a clean client presentation.

---

## 3. Strict Role-Based Navigation & Route Architecture

Public pages (`/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/support`) expose **zero** administrative links or controls to visitors or standard users. Route access is enforced via `DemoRouteGuard`:

### Standard User Portal (`USER` Role Only — Light Fintech Layout)
1. **`/dashboard`** — User Dashboard (USD balance, 5 display currencies `AED / SAR / QAR / INR / PKR`, instant demo USD top-up faucet, trend chart, recent ledger)
2. **`/wallet`** — My Wallet (USD primary account, display conversion table, internal wallet directory & account lookup)
3. **`/send`** — Send Money (double-entry USD transfer with recipient directory picker, quick amounts, memo, duplicate protection & confirmation receipt)
4. **`/transactions`** — Transaction History (type/status filters, search, CSV export, interactive receipt modal)
5. **`/crypto`** — Cryptocurrency (20 official cryptocurrencies, separated blockchain networks, 8 wallet brands, sample DEMO QR codes & manual hash submission)
6. **`/kyc`** — Account Verification (KYC) (interactive identity application + crypto payment activation instructions & tracking)
7. **`/profile`** — My Profile (editable personal address, city, postal code, country & password change flow)
8. **`/notifications`** — Notifications (live filter by status, mark single read / mark all read)
9. **`/support`** — Help & Support (interactive ticket composer, live status tracking & FAQ answers)
10. **Logout** — Clears active session and blocks protected re-entry (`-> /login`)

### Administrator Portal (`ADMIN` Role Only — Dedicated Dark Navy Governance Suite)
1. **`/admin`** — Admin Overview (KPIs, country distribution, live queues, instant action shortcuts)
2. **`/admin/users`** — User Management (create demo user, search/filter, inspect profile drawer, activate/suspend)
3. **`/admin/kyc`** — KYC Management (inspect submitted ID metadata, approve & activate, or reject with reason)
4. **`/admin/activations`** — Account Activation (review crypto TX hashes, approve/reject payments, activate accounts)
5. **`/admin/wallets`** — Wallet Management (monitor balances, execute credited/debited USD adjustments with audit trail)
6. **`/admin/transactions`** — Transaction Management (inspect, search, filter, and export full platform ledger CSV)
7. **`/admin/cryptocurrencies`** — Cryptocurrency Management (enable/disable any of the 20 assets for checkout)
8. **`/admin/networks`** — Supported Networks (toggle blockchain routes, inspect wallet addresses & add custom sandbox routes)
9. **`/admin/notifications`** — Notifications Management (broadcast targeted or platform-wide demo notices + resolve user support tickets)
10. **`/admin/audit-logs`** — Audit Logs (filterable security & operational governance trail)
11. **`/admin/settings`** — Platform Settings (maintenance banner, auto-approve toggles, demo conversion rate controls, full IndexedDB reset)
12. **Logout** — Ends admin session and locks protected routes (`-> /login`)

### Access Control Screen
- **`/access-denied`** — `403 — Access Denied` screen shown immediately if a logged-in `USER` attempts to visit any `/admin` or `/admin/*` URL directly.
- Unauthenticated visitors visiting protected pages redirect to `/login?next=<target>`.

---

## 4. Complete Client Demo & Persistence Test Checklist

Follow this sequence to verify every Stage 2 & RBAC requirement end-to-end:

1. **Open Website:** Launch `http://localhost:3006/` — inspect the Home page, currency converter, interactive 20-crypto selector & 8 supported wallets. Notice **zero** `/admin` links appear on public pages.
2. **Register New User:** Go to `/register` -> create a brand-new user account (with strong password and Terms checked).
3. **Log In as Normal User:** Sign in on `/login` (`user@demo.com` / `UserDemo@123` or your new user) -> redirects to `/dashboard`. Confirm sidebar shows ONLY the 10 user navigation items (no Admin links).
4. **Verify Role Route Block:** While signed in as `USER`, manually navigate to `http://localhost:3006/admin` -> confirm redirect to `/access-denied`.
5. **Interactive User Flow:** Top up demo USD on `/dashboard`, update address on `/profile`, send a demo transfer on `/send`, submit KYC + choose a crypto route & generate a demo TX hash on `/kyc`, open a ticket on `/support`.
6. **Log Out & Verify Re-entry Guard:** Click **Logout** -> confirm protected pages (`/dashboard`, `/wallet`, `/admin`) redirect to `/login`.
7. **Log In as Admin & Manage Platform:** Sign in with **`admin@demo.com` / `AdminDemo@123`** -> redirects to `/admin`. Confirm the complete dark navy 12-item Admin navigation appears. Review the user in `/admin/users`, approve KYC in `/admin/kyc`, approve TX hash in `/admin/activations`, inspect `/admin/audit-logs`, toggle assets in `/admin/cryptocurrencies`, and test `/admin/settings`.
8. **Verify Persistence on Refresh:** Log back in as your user -> confirm updated status (`ACTIVE` / `APPROVED`) and **press `F5` (hard browser refresh)** -> confirm all demo records stay saved in IndexedDB.

---

## 5. Next Stage (On Hold Until Approval)

Stage 3 (full backend KYC storage / further production integrations) will not begin until you approve Stage 2.
