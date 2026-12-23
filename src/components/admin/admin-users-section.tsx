"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  Search,
} from "lucide-react";
import { AdminPortalShell } from "@/components/layout/admin-portal-shell";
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
import { Modal, ModalContent } from "@/components/ui/modal";
import { NoticeBanner } from "@/components/ui/alert";
import { FlagIcon } from "@/components/ui/flag-icons";
import { CountrySelect } from "@/components/ui/country-select";
import { INTERNATIONAL_COUNTRIES, formatMoney } from "@/data/currencies";
import { useDemoPlatform } from "@/context/prototype-state";
import type { DemoUserRecord, DemoUserRole } from "@/lib/repositories/demo-repository";

function getCountryName(code: string): string {
  return (
    INTERNATIONAL_COUNTRIES.find(
      (c) => c.code.toUpperCase() === code.toUpperCase()
    )?.name ?? code.toUpperCase()
  );
}

export function AdminUsersSection() {
  const {
    snapshot,
    currentUser,
    adminCreateDemoUser,
    adminSetAccountStatus,
    adminReviewKyc,
    adminAdjustUsdBalance,
  } = useDemoPlatform();

  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  // Modals
  const [inspectedUserId, setInspectedUserId] = useState<string | null>(null);
  const [adjustingUser, setAdjustingUser] = useState<DemoUserRecord | null>(null);
  const [adjustDelta, setAdjustDelta] = useState("500");
  const [adjustReason, setAdjustReason] = useState("Admin balance adjustment (Demo)");

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("+971 50 123 4567");
  const [newCountry, setNewCountry] = useState("AE");
  const [newPwd, setNewPwd] = useState("DemoUser@123");
  const [newRole, setNewRole] = useState<DemoUserRole>("USER");
  const [newBalance, setNewBalance] = useState("1000");

  const userRows = useMemo(() => {
    return snapshot.users
      .map((u) => ({
        user: u,
        profile: snapshot.profiles.find((p) => p.userId === u.id) ?? null,
        wallet: snapshot.wallets.find((w) => w.userId === u.id) ?? null,
        kyc: snapshot.kycApplications.find((k) => k.userId === u.id) ?? null,
      }))
      .sort(
        (a, b) =>
          new Date(b.user.createdAt).getTime() -
          new Date(a.user.createdAt).getTime()
      );
  }, [snapshot.users, snapshot.profiles, snapshot.wallets, snapshot.kycApplications]);

  const filtered = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    return userRows.filter(({ user, wallet }) => {
      if (statusFilter !== "ALL" && user.accountStatus !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        user.fullName.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        (wallet?.walletNumber.toLowerCase().includes(q) ?? false)
      );
    });
  }, [userRows, searchInput, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const inspectedRecord = useMemo(
    () => userRows.find((r) => r.user.id === inspectedUserId) ?? null,
    [userRows, inspectedUserId]
  );

  if (!currentUser) return null;

  return (
    <AdminPortalShell
      title="User Management"
      subtitle="Search accounts, create demo users, inspect profiles, adjust USD balances, and activate or suspend access."
    >
      {feedback && (
        <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>
      )}

      <Card>
        <CardHeader className="border-b border-[#e3e8ee] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <CardTitle>User Directory ({filtered.length})</CardTitle>
            <CardDescription>All changes persist immediately to IndexedDB.</CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#697386]" />
              <Input
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, email, wallet ID..."
                className="pl-9"
              />
            </div>
            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="sm:w-48"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
              <option value="SUSPENDED">SUSPENDED</option>
            </Select>
            <Button type="button" variant="accent" size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              New User
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#e3e8ee] bg-[#f6f9fc] text-[11px] font-semibold uppercase tracking-wider text-[#697386]">
                <tr>
                  <th className="px-5 py-3">User &amp; Wallet</th>
                  <th className="px-5 py-3">Country</th>
                  <th className="px-5 py-3">Status &amp; KYC</th>
                  <th className="px-5 py-3 text-right">Demo USD</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3e8ee]">
                {paged.map(({ user, wallet, kyc }) => {
                  const kycState = kyc?.verificationStatus ?? "NOT_SUBMITTED";
                  const isSelf = user.id === currentUser.id;
                  return (
                    <tr key={user.id} className="hover:bg-[#f6f9fc]">
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-[#0a2540]">
                            {user.fullName}
                          </span>
                          <Badge variant={user.role === "ADMIN" ? "navy" : "neutral"}>
                            {user.role}
                          </Badge>
                        </div>
                        <p className="font-mono text-xs text-[#697386]">
                          {wallet?.walletNumber ?? "WLT-N/A"} · {user.email}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#425466]">
                        <span className="inline-flex items-center gap-2 font-medium text-[#0a2540]">
                          <FlagIcon countryCode={user.country} className="h-3.5 w-5" />
                          {getCountryName(user.country)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge
                            variant={
                              user.accountStatus === "ACTIVE"
                                ? "success"
                                : user.accountStatus === "SUSPENDED"
                                ? "danger"
                                : "warning"
                            }
                          >
                            {user.accountStatus}
                          </Badge>
                          <Badge
                            variant={
                              kycState === "APPROVED"
                                ? "success"
                                : kycState === "REJECTED"
                                ? "danger"
                                : kycState === "PENDING_REVIEW"
                                ? "warning"
                                : "neutral"
                            }
                          >
                            KYC: {kycState}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#0a2540] tabular-nums">
                        {formatMoney(wallet?.demoBalance ?? 0, "USD")}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setInspectedUserId(user.id)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Profile
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setAdjustingUser(user);
                              setAdjustDelta("500");
                            }}
                          >
                            Adjust $
                          </Button>
                          {user.accountStatus !== "ACTIVE" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="accent"
                              onClick={async () => {
                                const res = await adminSetAccountStatus({
                                  userId: user.id,
                                  accountStatus: "ACTIVE",
                                });
                                setFeedback(
                                  res.ok
                                    ? { tone: "success", text: `${user.email} activated.` }
                                    : { tone: "danger", text: res.error ?? "Failed." }
                                );
                              }}
                            >
                              Activate
                            </Button>
                          )}
                          {user.accountStatus !== "SUSPENDED" && (
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={isSelf}
                              onClick={async () => {
                                const res = await adminSetAccountStatus({
                                  userId: user.id,
                                  accountStatus: "SUSPENDED",
                                });
                                setFeedback(
                                  res.ok
                                    ? { tone: "success", text: `${user.email} suspended.` }
                                    : { tone: "danger", text: res.error ?? "Failed." }
                                );
                              }}
                            >
                              Suspend
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-[#e3e8ee] px-5 py-3 text-xs text-[#64748b]">
            <span>
              Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> (
              {filtered.length} matching users)
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Inspection Modal */}
      <Modal
        open={Boolean(inspectedRecord)}
        onOpenChange={(o) => !o && setInspectedUserId(null)}
      >
        <ModalContent
          title={inspectedRecord?.user.fullName ?? "User Profile"}
          description={`${inspectedRecord?.user.email ?? ""} · IndexedDB Profile Record`}
        >
          {inspectedRecord && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#e3e8ee] bg-[#f6f9fc] p-3.5">
                <div>
                  <p className="text-[#697386]">Role &amp; Standing</p>
                  <p className="font-semibold text-[#0a2540]">
                    {inspectedRecord.user.role} · {inspectedRecord.user.accountStatus}
                  </p>
                </div>
                <div>
                  <p className="text-[#697386]">Phone &amp; Country</p>
                  <p className="font-semibold text-[#0a2540] flex items-center gap-1.5">
                    <FlagIcon
                      countryCode={inspectedRecord.user.country}
                      className="h-3.5 w-4.5"
                    />
                    {inspectedRecord.user.phone}
                  </p>
                </div>
                <div>
                  <p className="text-[#697386]">Wallet Number</p>
                  <p className="font-mono font-semibold text-[#0066ff]">
                    {inspectedRecord.wallet?.walletNumber ?? "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-[#697386]">Demo USD Balance</p>
                  <p className="font-mono font-bold text-[#0a2540]">
                    {formatMoney(inspectedRecord.wallet?.demoBalance ?? 0, "USD")}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-[#697386]">Address Profile</p>
                  <p className="font-medium text-[#0a2540]">
                    {[
                      inspectedRecord.profile?.address,
                      inspectedRecord.profile?.city,
                      inspectedRecord.profile?.postalCode,
                      inspectedRecord.profile?.country
                        ? getCountryName(inspectedRecord.profile.country)
                        : null,
                    ]
                      .filter(Boolean)
                      .join(", ") || "No address submitted yet."}
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-[#e3e8ee] p-3 space-y-1">
                <p className="font-semibold text-[#0a2540]">
                  KYC Status: {inspectedRecord.kyc?.verificationStatus ?? "NOT_SUBMITTED"}
                </p>
                {inspectedRecord.kyc?.idFileName && (
                  <p className="font-mono text-[11px] text-[#697386]">
                    Documents: {inspectedRecord.kyc.idFileName} |{" "}
                    {inspectedRecord.kyc.proofOfAddressFileName}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="accent"
                  onClick={async () => {
                    await adminReviewKyc({
                      userId: inspectedRecord.user.id,
                      decision: "APPROVED",
                    });
                    setInspectedUserId(null);
                    setFeedback({
                      tone: "success",
                      text: `Approved KYC and activated ${inspectedRecord.user.email}.`,
                    });
                  }}
                >
                  Approve KYC &amp; Activate
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setInspectedUserId(null)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </ModalContent>
      </Modal>

      {/* Balance Adjustment Modal */}
      <Modal
        open={Boolean(adjustingUser)}
        onOpenChange={(o) => !o && setAdjustingUser(null)}
      >
        <ModalContent
          title={`Adjust Balance · ${adjustingUser?.fullName ?? ""}`}
          description="Audited demo USD balance adjustment persisted to IndexedDB."
        >
          {adjustingUser && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="u-adj-amt">Amount (USD, positive or negative)</Label>
                <Input
                  id="u-adj-amt"
                  type="number"
                  step="0.01"
                  value={adjustDelta}
                  onChange={(e) => setAdjustDelta(e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="u-adj-rsn">Audit Reason</Label>
                <Input
                  id="u-adj-rsn"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setAdjustingUser(null)}>
                  Cancel
                </Button>
                <Button
                  variant="accent"
                  onClick={async () => {
                    const res = await adminAdjustUsdBalance({
                      userId: adjustingUser.id,
                      deltaUsd: Number(adjustDelta) || 0,
                      reason: adjustReason,
                    });
                    setAdjustingUser(null);
                    setFeedback(
                      res.ok
                        ? {
                            tone: "success",
                            text: `Adjusted balance for ${adjustingUser.email}.`,
                          }
                        : { tone: "danger", text: res.error ?? "Adjustment failed." }
                    );
                  }}
                >
                  Apply Adjustment
                </Button>
              </div>
            </div>
          )}
        </ModalContent>
      </Modal>

      {/* Create Demo User Modal */}
      <Modal open={createOpen} onOpenChange={setCreateOpen}>
        <ModalContent
          title="Create New Demo Account"
          description="Add a user or administrator account directly to browser IndexedDB."
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await adminCreateDemoUser({
                fullName: newName,
                email: newEmail,
                phone: newPhone,
                country: newCountry,
                password: newPwd,
                role: newRole,
                initialBalanceUsd: Number(newBalance) || 0,
              });
              if (!res.ok) {
                setFeedback({
                  tone: "danger",
                  text: res.error ?? "Failed to create account.",
                });
              } else {
                setCreateOpen(false);
                setNewName("");
                setNewEmail("");
                setFeedback({
                  tone: "success",
                  text: `Created demo ${newRole} account ${newEmail}!`,
                });
              }
            }}
            className="space-y-3"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="nu-name">Full Name</Label>
                <Input
                  id="nu-name"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Sara Al-Fayed"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="nu-email">Email</Label>
                <Input
                  id="nu-email"
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="sara@demo.com"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="nu-country">Country</Label>
                <CountrySelect
                  id="nu-country"
                  value={newCountry}
                  onChange={setNewCountry}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="nu-phone">Phone</Label>
                <Input
                  id="nu-phone"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="nu-role">Role</Label>
                <Select
                  id="nu-role"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as DemoUserRole)}
                >
                  <option value="USER">USER (Member)</option>
                  <option value="ADMIN">ADMIN (Governance)</option>
                </Select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="nu-bal">Initial Demo USD</Label>
                <Input
                  id="nu-bal"
                  type="number"
                  value={newBalance}
                  onChange={(e) => setNewBalance(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="nu-pwd">Password</Label>
              <Input
                id="nu-pwd"
                required
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="accent">
                Create Demo Account
              </Button>
            </div>
          </form>
        </ModalContent>
      </Modal>
    </AdminPortalShell>
  );
}
