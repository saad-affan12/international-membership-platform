"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, MailCheck, ShieldAlert } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { NoticeBanner } from "@/components/ui/alert";
import { useDemoPlatform } from "@/context/prototype-state";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") ?? "";
  const { hydrated, verifyEmailToken } = useDemoPlatform();

  const [token, setToken] = useState(initialToken);
  const [status, setStatus] = useState<"idle" | "verifying" | "verified" | "error">(
    initialToken ? "verifying" : "idle"
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!hydrated || !initialToken) return;
    let cancelled = false;
    verifyEmailToken(initialToken).then((res) => {
      if (cancelled) return;
      if (!res.ok) {
        setStatus("error");
        setMessage(res.error ?? "Verification failed.");
      } else {
        setStatus("verified");
        setMessage(
          `Demo email (${res.data?.email ?? "account"}) verified successfully in IndexedDB.`
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [hydrated, initialToken, verifyEmailToken]);

  async function handleManualVerify(e: React.FormEvent) {
    e.preventDefault();
    setStatus("verifying");
    const res = await verifyEmailToken(token);
    if (!res.ok) {
      setStatus("error");
      setMessage(res.error ?? "Verification failed.");
    } else {
      setStatus("verified");
      setMessage(
        `Demo email (${res.data?.email ?? "account"}) verified successfully in IndexedDB.`
      );
    }
  }

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader className="border-b border-[#e2e8f0]">
        <div className="flex items-center gap-2 text-[#0066ff] mb-1">
          <MailCheck className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Demo Email Verification
          </span>
        </div>
        <CardTitle className="text-2xl">Verify Your Email Address</CardTitle>
        <CardDescription>
          Validates your simulated verification token locally in browser IndexedDB.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-5">
        {status === "verifying" && (
          <NoticeBanner tone="info">Validating demo verification token...</NoticeBanner>
        )}

        {status === "verified" && (
          <div className="space-y-4">
            <NoticeBanner
              tone="success"
              title="Email Verified (Demo)"
              icon={<CheckCircle2 className="h-5 w-5 text-emerald-700" />}
            >
              {message}
            </NoticeBanner>
            <Button asChild variant="accent" className="w-full">
              <Link href="/login">Proceed to Sign In</Link>
            </Button>
          </div>
        )}

        {status === "error" && (
          <NoticeBanner
            tone="danger"
            title="Verification Failed"
            icon={<ShieldAlert className="h-5 w-5 text-rose-700" />}
          >
            {message}
          </NoticeBanner>
        )}

        {status !== "verified" && (
          <form onSubmit={handleManualVerify} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="verify-token">Verification Token</Label>
              <Input
                id="verify-token"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste verification token"
                className="font-mono text-xs"
              />
            </div>
            <Button type="submit" variant="accent" className="w-full">
              Verify Demo Token
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f9fc]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-14 sm:px-6">
        <Suspense fallback={<div className="text-sm text-[#425466]">Loading...</div>}>
          <VerifyEmailInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
