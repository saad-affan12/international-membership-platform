"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, LockKeyhole } from "lucide-react";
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

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const initialToken = searchParams.get("token") ?? "";
  const { resetPasswordWithToken } = useDemoPlatform();

  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const res = await resetPasswordWithToken({
      token,
      password,
      confirmPassword,
    });
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? "Unable to update demo password.");
    } else {
      setDone(true);
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader className="border-b border-[#e2e8f0]">
        <div className="flex items-center gap-2 text-[#0066ff] mb-1">
          <LockKeyhole className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            Demo Password Reset
          </span>
        </div>
        <CardTitle className="text-2xl">Choose a New Password</CardTitle>
        <CardDescription>
          Updates your demo password hash in IndexedDB and invalidates the token.
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-6 space-y-4">
        {error && <NoticeBanner tone="danger">{error}</NoticeBanner>}

        {done ? (
          <div className="space-y-4">
            <NoticeBanner
              tone="success"
              title="Password Replaced (Demo)"
              icon={<CheckCircle2 className="h-5 w-5 text-emerald-700" />}
            >
              Your demo password has been updated locally in IndexedDB.
            </NoticeBanner>
            <Button asChild variant="accent" className="w-full">
              <Link href="/login">Sign In with New Password</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="rst-token">Reset Token</Label>
              <Input
                id="rst-token"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                className="font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rst-pwd">New Password</Label>
              <div className="relative">
                <Input
                  id="rst-pwd"
                  type={showPwd ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, upper/lower/number/symbol"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((p) => !p)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#697386] cursor-pointer"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rst-confirm">Confirm New Password</Label>
              <Input
                id="rst-confirm"
                type={showPwd ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />
            </div>

            <Button type="submit" variant="accent" className="w-full" disabled={loading}>
              {loading ? "Updating Password..." : "Reset Demo Password"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f9fc]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-lg px-4 py-14 sm:px-6">
        <Suspense fallback={<div className="text-sm text-[#425466]">Loading...</div>}>
          <ResetPasswordInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
