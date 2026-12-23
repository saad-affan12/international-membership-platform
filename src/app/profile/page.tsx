"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, KeyRound, MailCheck, Save, UserCircle2 } from "lucide-react";
import { DemoRouteGuard } from "@/components/auth/demo-route-guard";
import { UserPortalShell } from "@/components/layout/user-portal-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { NoticeBanner } from "@/components/ui/alert";
import { CountrySelect } from "@/components/ui/country-select";
import { useDemoPlatform } from "@/context/prototype-state";

function ProfileFormInner({
  initialFullName,
  email,
  initialPhone,
  initialCountry,
  initialDob,
  initialAddress,
  initialCity,
  initialPostalCode,
  onSave,
}: {
  initialFullName: string;
  email: string;
  initialPhone: string;
  initialCountry: string;
  initialDob: string;
  initialAddress: string;
  initialCity: string;
  initialPostalCode: string;
  onSave: (input: {
    fullName: string;
    phone: string;
    country: string;
    dateOfBirth: string | null;
    address: string;
    city: string;
    postalCode: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}) {
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [country, setCountry] = useState(initialCountry);
  const [dateOfBirth, setDateOfBirth] = useState(initialDob);
  const [address, setAddress] = useState(initialAddress);
  const [city, setCity] = useState(initialCity);
  const [postalCode, setPostalCode] = useState(initialPostalCode);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const res = await onSave({
      fullName,
      phone,
      country,
      dateOfBirth: dateOfBirth || null,
      address,
      city,
      postalCode,
    });
    setSaving(false);
    if (!res.ok) {
      setNotice({ tone: "danger", text: res.error ?? "Unable to update profile." });
    } else {
      setNotice({
        tone: "success",
        text: "Profile details updated in IndexedDB and preserved across browser reloads!",
      });
    }
  }

  return (
    <div className="space-y-4">
      {notice && <NoticeBanner tone={notice.tone}>{notice.text}</NoticeBanner>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="p-name">Full Legal Name</Label>
            <Input
              id="p-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-email">Login Email</Label>
            <Input
              id="p-email"
              value={email}
              disabled
              className="bg-[#f8fafd] font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-phone">International Phone</Label>
            <Input
              id="p-phone"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-country">Country</Label>
            <CountrySelect id="p-country" value={country} onChange={setCountry} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-dob">Date of Birth</Label>
            <Input
              id="p-dob"
              type="date"
              value={dateOfBirth}
              onChange={(e) => setDateOfBirth(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-city">City</Label>
            <Input
              id="p-city"
              placeholder="Dubai"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="p-addr">Street / Office Address</Label>
            <Input
              id="p-addr"
              placeholder="Index Tower, DIFC"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-postal">Postal / ZIP Code</Label>
            <Input
              id="p-postal"
              placeholder="506888"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
            />
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="submit" variant="accent" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Profile Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function MyProfileContent() {
  const {
    currentUser,
    currentProfile,
    updateProfile,
    changeDemoPassword,
    resendVerification,
  } = useDemoPlatform();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdBusy, setPwdBusy] = useState(false);
  const [pwdNotice, setPwdNotice] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);
  const [verifyPath, setVerifyPath] = useState<string | null>(null);

  if (!currentUser) return null;

  async function handlePasswordChange(e: React.FormEvent) {
    e.preventDefault();
    setPwdBusy(true);
    setPwdNotice(null);
    const res = await changeDemoPassword({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    setPwdBusy(false);
    if (!res.ok) {
      setPwdNotice({ tone: "danger", text: res.error ?? "Password update failed." });
    } else {
      setPwdNotice({
        tone: "success",
        text: "Demo password updated in IndexedDB!",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  }

  return (
    <UserPortalShell
      title="My Profile"
      subtitle="Manage personal contact details, residence address, email verification, and password."
    >
      <Card>
        <CardHeader className="border-b border-[#e2e8f0] flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <UserCircle2 className="h-5 w-5 text-[#0066ff]" />
              Personal Information
            </CardTitle>
            <CardDescription>
              Saved in IndexedDB and synced immediately.
            </CardDescription>
          </div>
          <Badge variant={currentUser.emailVerified ? "success" : "warning"}>
            {currentUser.emailVerified ? (
              <CheckCircle2 className="h-3 w-3" />
            ) : null}
            {currentUser.emailVerified ? "Email Verified" : "Email Pending"}
          </Badge>
        </CardHeader>
        <CardContent className="pt-5">
          <ProfileFormInner
            key={`${currentUser.id}-${currentProfile?.updatedAt ?? currentUser.updatedAt}`}
            initialFullName={currentUser.fullName}
            email={currentUser.email}
            initialPhone={currentUser.phone}
            initialCountry={currentProfile?.country || currentUser.country}
            initialDob={currentProfile?.dateOfBirth ? currentProfile.dateOfBirth.slice(0, 10) : ""}
            initialAddress={currentProfile?.address ?? ""}
            initialCity={currentProfile?.city ?? ""}
            initialPostalCode={currentProfile?.postalCode ?? ""}
            onSave={updateProfile}
          />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="border-b border-[#e2e8f0]">
            <CardTitle className="flex items-center gap-2 text-base">
              <KeyRound className="h-4.5 w-4.5 text-[#0066ff]" />
              Update Demo Password
            </CardTitle>
            <CardDescription>
              Test client-side SHA-256 demo password replacement.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5 space-y-4">
            {pwdNotice && <NoticeBanner tone={pwdNotice.tone}>{pwdNotice.text}</NoticeBanner>}
            <form onSubmit={handlePasswordChange} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="cp-cur">Current Password</Label>
                <Input
                  id="cp-cur"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cp-new">New Strong Password</Label>
                  <Input
                    id="cp-new"
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cp-conf">Confirm New Password</Label>
                  <Input
                    id="cp-conf"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" variant="outline" disabled={pwdBusy}>
                {pwdBusy ? "Updating..." : "Change Password"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MailCheck className="h-4.5 w-4.5 text-[#0066ff]" />
              Email Verification Simulation
            </CardTitle>
            <CardDescription>Status for {currentUser.email}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-[#425466]">
            {currentUser.emailVerified ? (
              <NoticeBanner tone="success">
                Your email address is verified in the local Demo DB.
              </NoticeBanner>
            ) : (
              <div className="space-y-3">
                <p>Click below to generate a simulated verification link.</p>
                <Button
                  type="button"
                  size="sm"
                  variant="accent"
                  onClick={async () => {
                    const res = await resendVerification(currentUser.email);
                    if (res.ok && res.data?.verificationPath) {
                      setVerifyPath(res.data.verificationPath);
                    }
                  }}
                >
                  Generate Verification Link
                </Button>
                {verifyPath && (
                  <p>
                    <Link
                      href={verifyPath}
                      className="font-mono font-bold text-[#0066ff] underline"
                    >
                      Open {verifyPath} →
                    </Link>
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </UserPortalShell>
  );
}

export default function ProfilePage() {
  return (
    <DemoRouteGuard requiredRole="USER">
      <MyProfileContent />
    </DemoRouteGuard>
  );
}
