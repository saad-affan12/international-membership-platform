"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Eye, EyeOff, MailCheck } from "lucide-react";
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
import { MotionFadeIn } from "@/components/motion/motion-primitives";
import { GoogleColorIcon } from "@/components/ui/custom-icons";
import { FlagIcon } from "@/components/ui/flag-icons";
import { CountrySelect } from "@/components/ui/country-select";
import { INTERNATIONAL_COUNTRIES } from "@/data/currencies";
import { useDemoPlatform } from "@/context/prototype-state";

export default function RegisterPage() {
  const { registerUser } = useDemoPlatform();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("AE");
  const [phoneDial, setPhoneDial] = useState("+971");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googleInfo, setGoogleInfo] = useState(false);
  const [createdResult, setCreatedResult] = useState<{
    email: string;
    verificationPath: string;
  } | null>(null);

  function handleCountryChange(code: string) {
    setCountryCode(code);
    const match = INTERNATIONAL_COUNTRIES.find((c) => c.code === code);
    if (match) setPhoneDial(match.dial);
  }

  const pwdRules = {
    len: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    num: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setGoogleInfo(false);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptedTerms) {
      setError("You must accept the Terms and Conditions to register.");
      return;
    }

    setSubmitting(true);
    const fullPhone = `${phoneDial} ${phone.trim()}`.trim();
    const res = await registerUser({
      fullName,
      email,
      phone: fullPhone,
      country: countryCode,
      password,
      confirmPassword,
      acceptTerms: acceptedTerms,
    });
    setSubmitting(false);

    if (!res.ok || !res.data) {
      setError(res.error ?? "Unable to register demo account.");
      return;
    }

    setCreatedResult(res.data);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f6f9fc]">
      <Navbar />

      <main className="flex-1 mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
        <MotionFadeIn>
          <Card>
            <CardHeader className="border-b border-[#e2e8f0]">
              <CardTitle className="text-2xl">Create your Vaultline Demo Account</CardTitle>
              <CardDescription>
                Zero-config registration — saved immediately to local browser IndexedDB with a starter $250.00 demo USD wallet.
              </CardDescription>
            </CardHeader>

            <CardContent className="pt-6 space-y-5">
              {error && <NoticeBanner tone="danger">{error}</NoticeBanner>}
              {googleInfo && (
                <NoticeBanner tone="info" title="Google OAuth Preview (Demo)">
                  External OAuth keys are omitted in Zero-Config Demo Mode. Register cleanly with email below to persist your demo profile in IndexedDB.
                </NoticeBanner>
              )}

              {createdResult ? (
                <div className="space-y-5 py-2">
                  <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-sm text-emerald-950">
                      <p className="font-bold">Demo Account Created &amp; Persisted</p>
                      <p>
                        <span className="font-mono font-semibold">{createdResult.email}</span> is now stored locally in IndexedDB with a starter $250.00 demo USD wallet. You can sign in right away or verify your email link first.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0066ff]">
                      <MailCheck className="h-4 w-4" />
                      Simulated Email Verification Link
                    </div>
                    <p className="text-xs text-[#0a2540]">
                      Click below to test email verification, or proceed directly to Sign In:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button asChild size="sm" variant="accent">
                        <Link href="/login">
                          Sign In Now
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                      <Button asChild size="sm" variant="outline">
                        <Link href={createdResult.verificationPath}>
                          Verify Email First
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => setGoogleInfo(true)}
                    className="w-full justify-center gap-3 border-[#cbd5e1] bg-white hover:bg-[#f8fafd] font-semibold text-[#0a2540]"
                  >
                    <GoogleColorIcon className="h-5 w-5" />
                    Sign up with Google
                  </Button>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-[#e2e8f0]" />
                    <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                      or register with email
                    </span>
                    <div className="flex-grow border-t border-[#e2e8f0]" />
                  </div>

                  <form onSubmit={handleRegisterSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-name">Full Name</Label>
                      <Input
                        id="reg-name"
                        required
                        placeholder="e.g. Nadia Al-Mansoor"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="reg-email">Email Address</Label>
                      <Input
                        id="reg-email"
                        type="email"
                        required
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="reg-country">Country</Label>
                        <CountrySelect
                          id="reg-country"
                          value={countryCode}
                          onChange={handleCountryChange}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="reg-phone">Phone Number</Label>
                        <div className="flex gap-2">
                          <div className="flex h-10 items-center gap-1.5 rounded-lg border border-[#d2dae4] bg-[#f8fafd] px-2.5 shrink-0">
                            <FlagIcon countryCode={countryCode} className="h-3.5 w-4.5" />
                            <input
                              aria-label="Dial code"
                              value={phoneDial}
                              onChange={(e) => setPhoneDial(e.target.value)}
                              className="w-11 bg-transparent font-mono text-xs font-semibold text-[#0a2540] focus:outline-none"
                            />
                          </div>
                          <Input
                            id="reg-phone"
                            required
                            placeholder="50 482 1930"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="reg-password">Password</Label>
                        <div className="relative">
                          <Input
                            id="reg-password"
                            type={showPwd ? "text" : "password"}
                            required
                            placeholder="Strong password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPwd((p) => !p)}
                            aria-label="Toggle password visibility"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#697386] hover:text-[#0a2540] cursor-pointer"
                          >
                            {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="reg-confirm">Confirm Password</Label>
                        <div className="relative">
                          <Input
                            id="reg-confirm"
                            type={showConfirm ? "text" : "password"}
                            required
                            placeholder="Re-enter password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirm((p) => !p)}
                            aria-label="Toggle confirm password visibility"
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#697386] hover:text-[#0a2540] cursor-pointer"
                          >
                            {showConfirm ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 text-[11px]">
                      <span className={pwdRules.len ? "text-emerald-700 font-semibold" : "text-[#64748b]"}>
                        • 8+ chars
                      </span>
                      <span className={pwdRules.upper ? "text-emerald-700 font-semibold" : "text-[#64748b]"}>
                        • Uppercase
                      </span>
                      <span className={pwdRules.lower ? "text-emerald-700 font-semibold" : "text-[#64748b]"}>
                        • Lowercase
                      </span>
                      <span className={pwdRules.num ? "text-emerald-700 font-semibold" : "text-[#64748b]"}>
                        • Number
                      </span>
                      <span className={pwdRules.special ? "text-emerald-700 font-semibold" : "text-[#64748b]"}>
                        • Special char (@#$!)
                      </span>
                    </div>

                    <label className="flex items-start gap-2.5 rounded-xl border border-[#e3e8ee] bg-[#f6f9fc] p-3.5 text-xs text-[#425466] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-[#0066ff]"
                      />
                      <span>
                        I accept the Terms and Conditions and acknowledge all balances, payments, and verifications operate strictly in Demo Mode.
                      </span>
                    </label>

                    <Button
                      type="submit"
                      variant="accent"
                      size="lg"
                      className="w-full"
                      disabled={submitting}
                    >
                      {submitting ? "Saving Demo Account..." : "Create Demo Account"}
                      <ArrowRight className="h-4 w-4" />
                    </Button>

                    <p className="text-center text-xs text-[#697386]">
                      Already registered?{" "}
                      <Link href="/login" className="font-semibold text-[#0066ff] hover:underline">
                        Sign in
                      </Link>
                    </p>
                  </form>
                </div>
              )}
            </CardContent>
          </Card>
        </MotionFadeIn>
      </main>

      <Footer />
    </div>
  );
}
