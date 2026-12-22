"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, KeyRound } from "lucide-react";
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

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useDemoPlatform();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    message: string;
    resetPath?: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await requestPasswordReset(email);
    setLoading(false);
    if (!res.ok || !res.data) {
      setError(res.error ?? "Unable to generate recovery token.");
    } else {
      setResult(res.data);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f9fc]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-md px-4 py-14 sm:px-6">
        <Card>
          <CardHeader className="border-b border-[#e2e8f0]">
            <div className="flex items-center gap-2 text-[#0066ff] mb-1">
              <KeyRound className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Demo Account Recovery
              </span>
            </div>
            <CardTitle className="text-2xl">Forgot Password</CardTitle>
            <CardDescription>
              Generates a single-use simulated reset link inside local browser IndexedDB.
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6 space-y-4">
            {error && <NoticeBanner tone="danger">{error}</NoticeBanner>}

            {result ? (
              <div className="space-y-4">
                <NoticeBanner tone="success" title="Reset Request Created (Demo)">
                  {result.message}
                </NoticeBanner>

                {result.resetPath && (
                  <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4 space-y-3 text-xs">
                    <p className="font-bold text-[#0066ff]">
                      Simulated Reset Link (Demo Only)
                    </p>
                    <Button asChild size="sm" variant="accent" className="w-full">
                      <Link href={result.resetPath}>
                        Open Password Reset Screen
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                )}

                <Button asChild variant="outline" className="w-full">
                  <Link href="/login">Back to Sign In</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="forgot-email">Registered Email Address</Label>
                  <Input
                    id="forgot-email"
                    type="email"
                    required
                    placeholder="user@demo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  variant="accent"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? "Generating Reset Token..." : "Send Simulated Reset Link"}
                </Button>
                <p className="text-center text-xs text-[#64748b]">
                  <Link href="/login" className="font-semibold text-[#0066ff] hover:underline">
                    Return to Sign In
                  </Link>
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
