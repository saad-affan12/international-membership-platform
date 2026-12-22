"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  MailCheck,
  RotateCcw,
  Sparkles,
} from "lucide-react";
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
import { MotionFadeIn } from "@/components/motion/motion-primitives";
import { GoogleColorIcon } from "@/components/ui/custom-icons";
import { useDemoPlatform } from "@/context/prototype-state";

export function LoginClient({
  initialError,
  nextPath,
}: {
  initialError?: string;
  nextPath?: string;
}) {
  const router = useRouter();
  const {
    hydrated,
    currentUser,
    loginUser,
    resendVerification,
    resetDemoDatabase,
  } = useDemoPlatform();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPwd, setShowPwd] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialError === "admin_required"
      ? "Administrator demo role required to access /admin."
      : null
  );
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [resendUrl, setResendUrl] = useState<string | null>(null);
  const [googleNotice, setGoogleNotice] = useState(false);

  useEffect(() => {
    if (!hydrated || !currentUser) return;
    const safeNext =
      nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
        ? nextPath
        : null;
    const destination =
      currentUser.role === "ADMIN"
        ? safeNext ?? "/admin"
        : safeNext && !safeNext.startsWith("/admin")
        ? safeNext
        : "/dashboard";
    router.replace(destination);
  }, [hydrated, currentUser, nextPath, router]);

  async function submitLogin(targetEmail: string, targetPassword: string) {
    setError(null);
    setInfoMsg(null);
    setResendUrl(null);
    setGoogleNotice(false);
    setLoading(true);

    const res = await loginUser({
      email: targetEmail,
      password: targetPassword,
      rememberMe,
    });

    if (!res.ok || !res.data) {
      setError(res.error ?? "Invalid email or password.");
      setLoading(false);
      return;
    }

    const safeNext =
      nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
        ? nextPath
        : null;
    const destination =
      res.data.user.role === "ADMIN"
        ? safeNext ?? "/admin"
        : safeNext && !safeNext.startsWith("/admin")
        ? safeNext
        : "/dashboard";

    router.push(destination);
  }

  async function handleResendVerification() {
    if (!email) return;
    const res = await resendVerification(email);
    if (res.ok && res.data?.verificationPath) {
      setResendUrl(res.data.verificationPath);
    }
  }

  async function handleResetDemo() {
    await resetDemoDatabase();
    setError(null);
    setInfoMsg(
      "Local IndexedDB demo database reset to default seed accounts (admin@demo.com & user@demo.com)."
    );
  }

  function handleDemoLogin(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
    void submitLogin(demoEmail, demoPass);
  }

  return (
    <MotionFadeIn className="grid gap-6 lg:grid-cols-12 items-start">
      <Card className="lg:col-span-7">
        <CardHeader className="border-b border-[#e2e8f0]">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Sign in to Vaultline Demo</CardTitle>
              <CardDescription className="mt-1">
                Zero-config local demonstration auth persisted cleanly in browser IndexedDB.
              </CardDescription>
            </div>
            <LockKeyhole className="h-5 w-5 text-[#0066ff]" />
          </div>
        </CardHeader>

        <CardContent className="pt-6 space-y-5">
          <NoticeBanner tone="info" title="Demo-Only Authentication (Client Persistence)">
            Sign in with any newly registered account or the one-click Admin / User demo accounts on the right. Browser storage is for demonstration only — not production security.
          </NoticeBanner>

          {error && <NoticeBanner tone="danger">{error}</NoticeBanner>}
          {infoMsg && <NoticeBanner tone="success">{infoMsg}</NoticeBanner>}

          {resendUrl && (
            <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4 text-xs">
              <Link
                href={resendUrl}
                className="font-mono font-semibold text-[#0066ff] underline"
              >
                Click here to complete simulated verification →
              </Link>
            </div>
          )}

          {googleNotice && (
            <NoticeBanner tone="info" title="Google OAuth Preview (Demo)">
              External Google OAuth providers are omitted in Zero-Config Demo Mode. Use email sign-in below or the instant Demo Account buttons.
            </NoticeBanner>
          )}

          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setGoogleNotice(true)}
            className="w-full justify-center gap-3 border-[#cbd5e1] bg-white hover:bg-[#f8fafd] font-semibold text-[#0a2540]"
          >
            <GoogleColorIcon className="h-5 w-5" />
            Continue with Google
          </Button>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-[#e2e8f0]" />
            <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
              or sign in with email
            </span>
            <div className="flex-grow border-t border-[#e2e8f0]" />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void submitLogin(email, password);
            }}
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="login-email">Email Address</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-pwd">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#0066ff] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="login-pwd"
                  type={showPwd ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs text-[#425466] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-[#0066ff]"
                />
                <span>Keep demo session active on browser refresh</span>
              </label>
              {email && (
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066ff] hover:underline cursor-pointer"
                >
                  <MailCheck className="h-3.5 w-3.5" />
                  Verify Email Link
                </button>
              )}
            </div>

            <Button
              type="submit"
              variant="accent"
              size="lg"
              className="w-full"
              disabled={loading || !hydrated}
            >
              {loading ? "Authenticating..." : "Sign In"}
              <ArrowRight className="h-4 w-4" />
            </Button>

            <p className="text-center text-xs text-[#64748b]">
              New to the platform?{" "}
              <Link href="/register" className="font-semibold text-[#0066ff] hover:underline">
                Register a new demo account
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>

      <Card className="lg:col-span-5 border-[#bfdbfe] bg-[#f6f9fc]">
        <CardHeader>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0066ff]">
            <Sparkles className="h-3.5 w-3.5" />
            Zero-Config Demo Credentials
          </div>
          <CardTitle className="text-base">Instant Client Presentation Accounts</CardTitle>
          <CardDescription>
            Automatically pre-seeded in browser IndexedDB on startup.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-xl border border-[#e2e8f0] bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0a2540]">
                Demo Administrator
              </span>
              <span className="rounded-md bg-[#f1f5f9] px-2 py-0.5 font-mono text-[11px] text-[#0a2540]">
                /admin
              </span>
            </div>
            <div className="font-mono text-xs text-[#425466] space-y-0.5">
              <p>Email: admin@demo.com</p>
              <p>Password: AdminDemo@123</p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="default"
              className="w-full"
              disabled={loading || !hydrated}
              onClick={() => handleDemoLogin("admin@demo.com", "AdminDemo@123")}
            >
              Sign In as Demo Admin
            </Button>
          </div>

          <div className="rounded-xl border border-[#e2e8f0] bg-white p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0066ff]">
                Demo Standard User
              </span>
              <span className="rounded-md bg-[#eff6ff] px-2 py-0.5 font-mono text-[11px] text-[#0066ff]">
                /dashboard
              </span>
            </div>
            <div className="font-mono text-xs text-[#425466] space-y-0.5">
              <p>Email: user@demo.com</p>
              <p>Password: UserDemo@123</p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="accent"
              className="w-full"
              disabled={loading || !hydrated}
              onClick={() => handleDemoLogin("user@demo.com", "UserDemo@123")}
            >
              Sign In as Demo User
            </Button>
          </div>

          <div className="pt-2 border-t border-[#dbeafe]">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleResetDemo}
              className="w-full"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo IndexedDB to Fresh Seed
            </Button>
          </div>
        </CardContent>
      </Card>
    </MotionFadeIn>
  );
}
