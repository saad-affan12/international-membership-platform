import Link from "next/link";
import { BrandMark } from "@/components/layout/navbar";

export function Footer() {
  return (
    <footer className="border-t border-[#e2e8f0] bg-[#07192e] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <BrandMark dark />
            <p className="text-sm leading-relaxed text-slate-400">
              International USD treasury wallet platform architected for UAE and cross-border operations exceeding 25,000 global participants.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-[#3b82f6]" />
              Target Production Domain: <span className="font-mono text-white">vaultline.com</span>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-white">
              Onboarding
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/register" className="hover:text-white transition-colors">Registration</Link></li>
              <li><Link href="/login" className="hover:text-white transition-colors">Sign In</Link></li>
              <li><Link href="/forgot-password" className="hover:text-white transition-colors">Forgot Password</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-white">
              Customer Portal
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li><Link href="/dashboard" className="hover:text-white transition-colors">User Dashboard</Link></li>
              <li><Link href="/wallet" className="hover:text-white transition-colors">My Wallet &amp; Funding</Link></li>
              <li><Link href="/crypto" className="hover:text-white transition-colors">Cryptocurrency Options</Link></li>
              <li><Link href="/kyc" className="hover:text-white transition-colors">Account Verification (KYC)</Link></li>
              <li><Link href="/support" className="hover:text-white transition-colors">Help &amp; Support</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.12em] text-white">
              Regulatory &amp; Legal Notice
            </h4>
            <p className="text-xs leading-relaxed text-slate-400">
              This Zero-Config Demo Platform operates strictly with simulated balances, local IndexedDB persistence, and placeholder crypto addresses. It does not represent legal authorization. UAE licensing, AML/KYC approvals, and licensed payment providers must be verified before live operations.
            </p>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row justify-between gap-4 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Vaultline Demo Platform. Crypto &amp; wallet logos denote network compatibility only (non-affiliated).</p>
          <p className="font-mono">Base Ledger: USD · Display: AED · SAR · QAR · INR · PKR</p>
        </div>
      </div>
    </footer>
  );
}
