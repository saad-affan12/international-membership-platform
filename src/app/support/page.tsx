"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, LifeBuoy, Send, ShieldCheck } from "lucide-react";
import { UserPortalShell } from "@/components/layout/user-portal-shell";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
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
import { NoticeBanner } from "@/components/ui/alert";
import { useDemoPlatform } from "@/context/prototype-state";
import type { DemoSupportTicketRecord } from "@/lib/repositories/demo-repository";

const FAQS = [
  {
    q: "Why are AED, SAR, QAR, INR, and PKR shown as display-only equivalents?",
    a: "All internal double-entry balances and transfers settle strictly in USD so multi-currency rounding bugs never occur. Regional currencies provide real-time reference conversions alongside the demo exchange-rate timestamp.",
  },
  {
    q: "Why are USDT on Ethereum and USDT on TRON shown separately?",
    a: "Stablecoins and multi-chain tokens operate independently on different blockchains (e.g., ERC-20 vs. TRC-20). Always confirm both asset ticker and network standard match before submitting any activation reference.",
  },
  {
    q: "Are crypto payments or KYC uploads connecting to live external servers?",
    a: "No. In Zero-Config Demo Mode, all data saves locally in browser IndexedDB (vaultline_demo_db) so you can demonstrate complete registration, profile edits, transfers, KYC review, and persistence across reloads with zero setup.",
  },
  {
    q: "How do I reset the demonstration environment back to clean seed accounts?",
    a: "Log out to the Sign In screen and click 'Reset Demo IndexedDB to Fresh Seed', which restores admin@demo.com, user@demo.com, and default sample balances.",
  },
];

function SupportBody({ isUserLoggedIn }: { isUserLoggedIn: boolean }) {
  const { currentSupportTickets, submitSupportTicket } = useDemoPlatform();
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [category, setCategory] =
    useState<DemoSupportTicketRecord["category"]>("Wallet & Transfers");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  async function handleSubmitTicket(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);
    const res = await submitSupportTicket({ category, subject, message });
    setSubmitting(false);
    if (!res.ok) {
      setNotice({ tone: "danger", text: res.error ?? "Unable to submit ticket." });
    } else {
      setNotice({
        tone: "success",
        text: `Support inquiry saved to IndexedDB (Reference: ${res.data?.reference}).`,
      });
      setSubject("");
      setMessage("");
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-6">
          <CardHeader className="border-b border-[#e2e8f0]">
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#0066ff]" />
              Frequently Asked Questions
            </CardTitle>
            <CardDescription>Click any question to expand details.</CardDescription>
          </CardHeader>
          <CardContent className="p-4 space-y-2.5">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-[#e2e8f0] bg-[#f8fafd] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs sm:text-sm font-bold text-[#0a2540] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#64748b] transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#e2e8f0] bg-white px-4 py-3 text-xs leading-relaxed text-[#425466]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="border-b border-[#e2e8f0]">
            <CardTitle className="flex items-center gap-2">
              <LifeBuoy className="h-5 w-5 text-[#0066ff]" />
              Submit Support Request (Demo)
            </CardTitle>
            <CardDescription>
              Simulated concierge desk for client demonstrations.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5 space-y-4">
            {notice && <NoticeBanner tone={notice.tone}>{notice.text}</NoticeBanner>}

            {isUserLoggedIn ? (
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="sup-cat">Topic Category</Label>
                  <Select
                    id="sup-cat"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as DemoSupportTicketRecord["category"])
                    }
                  >
                    <option value="Wallet & Transfers">Wallet &amp; Transfers</option>
                    <option value="KYC Compliance">KYC Compliance</option>
                    <option value="Crypto Activation">Crypto Activation</option>
                    <option value="General">General Inquiry</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sup-sub">Subject</Label>
                  <Input
                    id="sup-sub"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Briefly describe your question"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sup-msg">Message</Label>
                  <textarea
                    id="sup-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Include transaction reference or KYC details if relevant..."
                    className="w-full rounded-lg border border-[#d2dae4] bg-white px-3 py-2 text-sm text-[#0a2540] focus:border-[#0066ff] focus:outline-none focus:ring-2 focus:ring-[#0066ff]/20"
                  />
                </div>
                <Button type="submit" variant="accent" className="w-full" disabled={submitting}>
                  <Send className="h-4 w-4" />
                  {submitting ? "Submitting..." : "Submit Support Ticket"}
                </Button>
              </form>
            ) : (
              <div className="space-y-3 text-xs text-[#425466]">
                <NoticeBanner tone="info">
                  Sign in as a demo user to submit tracked support tickets linked to your account.
                </NoticeBanner>
                <Button asChild variant="accent" className="w-full">
                  <Link href="/login?next=/support">Sign In to Open Ticket</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {isUserLoggedIn && currentSupportTickets.length > 0 && (
        <Card>
          <CardHeader className="border-b border-[#e2e8f0]">
            <CardTitle className="text-base">Your Support Tickets</CardTitle>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#e2e8f0]">
            {currentSupportTickets.map((t) => (
              <div
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-2 p-4 text-xs"
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-[#0a2540]">
                    <span className="font-mono text-[#0066ff] mr-2">{t.reference}</span>
                    {t.subject}
                  </p>
                  <p className="text-[#64748b]">{t.category} · {t.message}</p>
                </div>
                <Badge variant={t.status === "RESOLVED" ? "success" : "warning"}>
                  {t.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function HelpAndSupportPage() {
  const { hydrated, currentUser } = useDemoPlatform();

  if (hydrated && currentUser?.role === "USER") {
    return (
      <UserPortalShell
        title="Help & Support"
        subtitle="Browse quick answers or submit a tracked support inquiry in your demo account."
      >
        <SupportBody isUserLoggedIn={true} />
      </UserPortalShell>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f9fc]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0a2540]">
            Help &amp; Support Center
          </h1>
          <p className="text-sm text-[#425466]">
            Interactive documentation and concierge support for the Vaultline demo platform.
          </p>
        </div>
        <SupportBody isUserLoggedIn={false} />
      </main>
      <Footer />
    </div>
  );
}
