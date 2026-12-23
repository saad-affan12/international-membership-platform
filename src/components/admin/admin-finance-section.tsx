"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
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
import { formatMoney } from "@/data/currencies";
import { useDemoPlatform } from "@/context/prototype-state";
import type { DemoUserRecord } from "@/lib/repositories/demo-repository";

export function AdminWalletsSection() {
  const { snapshot, currentUser, adminAdjustUsdBalance, adminSetAccountStatus } =
    useDemoPlatform();
  const [search, setSearch] = useState("");
  const [adjustingUser, setAdjustingUser] = useState<DemoUserRecord | null>(null);
  const [delta, setDelta] = useState("500");
  const [reason, setReason] = useState("Treasury liquidity adjustment (Demo)");
  const [feedback, setFeedback] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  const walletRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snapshot.wallets
      .map((w) => ({
        wallet: w,
        user: snapshot.users.find((u) => u.id === w.userId),
      }))
      .filter(({ wallet, user }) => {
        if (!user) return false;
        if (!q) return true;
        return (
          wallet.walletNumber.toLowerCase().includes(q) ||
          user.fullName.toLowerCase().includes(q) ||
          user.email.toLowerCase().includes(q)
        );
      });
  }, [snapshot.wallets, snapshot.users, search]);

  const totalUsd = snapshot.wallets.reduce((sum, w) => sum + w.demoBalance, 0);

  if (!currentUser) return null;

  return (
    <AdminPortalShell
      title="Wallet Management"
      subtitle="Inspect all member USD demo wallets, perform audited credit/debit adjustments, and control wallet standing."
    >
      {feedback && <NoticeBanner tone={feedback.tone}>{feedback.text}</NoticeBanner>}

      <Card>
        <CardHeader className="border-b border-[#e3e8ee] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle>
              USD Wallets ({walletRows.length}) · Total {formatMoney(totalUsd, "USD")}
            </CardTitle>
            <CardDescription>Audited demo ledger controls</CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search wallet ID or owner..."
              className="pl-9"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e3e8ee] bg-[#f6f9fc] text-[11px] font-semibold uppercase tracking-wider text-[#697386]">
              <tr>
                <th className="px-5 py-3">Wallet ID</th>
                <th className="px-5 py-3">Account Owner</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Demo Balance</th>
                <th className="px-5 py-3 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e8ee]">
              {walletRows.map(({ wallet, user }) => {
                if (!user) return null;
                const isSelf = user.id === currentUser.id;
                return (
                  <tr key={wallet.id} className="hover:bg-[#f6f9fc]">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-[#0066ff]">
                      {wallet.walletNumber}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0a2540]">{user.fullName}</p>
                      <p className="font-mono text-xs text-[#64748b]">{user.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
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
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-bold text-[#0a2540]">
                      {formatMoney(wallet.demoBalance, "USD")}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setAdjustingUser(user);
                            setDelta("500");
                          }}
                        >
                          Credit / Debit
                        </Button>
                        {user.accountStatus !== "SUSPENDED" ? (
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={isSelf}
                            onClick={async () => {
                              await adminSetAccountStatus({
                                userId: user.id,
                                accountStatus: "SUSPENDED",
                              });
                              setFeedback({
                                tone: "success",
                                text: `Froze wallet for ${user.email}.`,
                              });
                            }}
                          >
                            Freeze
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="accent"
                            onClick={async () => {
                              await adminSetAccountStatus({
                                userId: user.id,
                                accountStatus: "ACTIVE",
                              });
                              setFeedback({
                                tone: "success",
                                text: `Unfroze wallet for ${user.email}.`,
                              });
                            }}
                          >
                            Unfreeze
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Modal
        open={Boolean(adjustingUser)}
        onOpenChange={(o) => !o && setAdjustingUser(null)}
      >
        <ModalContent
          title={`Wallet Adjustment · ${adjustingUser?.fullName ?? ""}`}
          description="Negative resulting balances are blocked."
        >
          {adjustingUser && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="w-adj-d">Delta Amount (USD)</Label>
                <Input
                  id="w-adj-d"
                  type="number"
                  step="0.01"
                  value={delta}
                  onChange={(e) => setDelta(e.target.value)}
                  className="font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="w-adj-r">Mandatory Audit Reason</Label>
                <Input
                  id="w-adj-r"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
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
                      deltaUsd: Number(delta) || 0,
                      reason,
                    });
                    setAdjustingUser(null);
                    setFeedback(
                      res.ok
                        ? { tone: "success", text: `Applied balance adjustment.` }
                        : { tone: "danger", text: res.error ?? "Failed." }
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
    </AdminPortalShell>
  );
}

export function AdminTransactionsSection() {
  const { snapshot } = useDemoPlatform();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snapshot.transactions.filter((tx) => {
      if (typeFilter !== "ALL" && tx.transactionType !== typeFilter) return false;
      if (!q) return true;
      const owner = snapshot.users.find((u) => u.id === tx.userId);
      return (
        tx.reference.toLowerCase().includes(q) ||
        tx.description.toLowerCase().includes(q) ||
        (owner?.email.toLowerCase().includes(q) ?? false) ||
        (owner?.fullName.toLowerCase().includes(q) ?? false)
      );
    });
  }, [snapshot.transactions, snapshot.users, search, typeFilter]);

  function exportCsv() {
    const header = "Reference,UserEmail,Type,Amount_USD,Status,CreatedAt,Description\n";
    const rows = filtered
      .map((tx) => {
        const owner = snapshot.users.find((u) => u.id === tx.userId);
        return [
          tx.reference,
          owner?.email ?? tx.userId,
          tx.transactionType,
          tx.amount.toFixed(2),
          tx.status,
          tx.createdAt,
          `"${tx.description.replace(/"/g, '""')}"`,
        ].join(",");
      })
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vaultline-admin-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminPortalShell
      title="Transaction Management"
      subtitle="Monitor every simulated transfer, deposit, and administrative adjustment across the platform."
    >
      <Card>
        <CardHeader className="border-b border-[#e3e8ee] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <CardTitle>Platform Transactions ({filtered.length})</CardTitle>
            <CardDescription>Full double-entry ledger visibility.</CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reference or user email..."
                className="pl-9"
              />
            </div>
            <Select
              aria-label="Filter transaction type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="sm:w-44"
            >
              <option value="ALL">All Types</option>
              <option value="DEMO_TOPUP">DEMO_TOPUP</option>
              <option value="TRANSFER_OUT">TRANSFER_OUT</option>
              <option value="TRANSFER_IN">TRANSFER_IN</option>
              <option value="ADMIN_ADJUSTMENT">ADMIN_ADJUSTMENT</option>
            </Select>
            <Button type="button" size="sm" variant="outline" onClick={exportCsv}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#e3e8ee] bg-[#f6f9fc] text-[11px] font-semibold uppercase tracking-wider text-[#697386]">
              <tr>
                <th className="px-5 py-3">Reference</th>
                <th className="px-5 py-3">Member</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Description</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e3e8ee]">
              {filtered.map((tx) => {
                const owner = snapshot.users.find((u) => u.id === tx.userId);
                return (
                  <tr key={tx.id} className="hover:bg-[#f6f9fc]">
                    <td className="px-5 py-3.5">
                      <p className="font-mono text-xs font-semibold text-[#0a2540]">
                        {tx.reference}
                      </p>
                      <p className="text-[11px] text-[#64748b]">
                        {new Date(tx.createdAt).toLocaleString()}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0a2540]">
                        {owner?.fullName ?? "Demo User"}
                      </p>
                      <p className="font-mono text-xs text-[#64748b]">
                        {owner?.email ?? tx.userId}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="neutral">
                        {tx.transactionType.replace(/_/g, " ")}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#425466]">
                      {tx.description}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono font-semibold text-[#0a2540]">
                      {tx.amount < 0 ? "-" : ""}
                      {formatMoney(Math.abs(tx.amount), "USD")}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="success">{tx.status}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AdminPortalShell>
  );
}
