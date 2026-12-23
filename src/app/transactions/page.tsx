"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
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
import { Input, Select } from "@/components/ui/input";
import { Modal, ModalContent } from "@/components/ui/modal";
import { useDemoPlatform } from "@/context/prototype-state";
import type { DemoTransactionRecord } from "@/lib/repositories/demo-repository";
import { convertUsdToDisplay, formatMoney } from "@/data/currencies";

function isCreditType(
  txType: DemoTransactionRecord["transactionType"],
  amount: number
): boolean {
  if (txType === "ADMIN_ADJUSTMENT") return amount >= 0;
  return (
    txType === "DEMO_TOPUP" ||
    txType === "CREDIT" ||
    txType === "TRANSFER_IN"
  );
}

function TransactionHistoryContent() {
  const { currentUser, currentTransactions, displayCurrency } = useDemoPlatform();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [selectedTx, setSelectedTx] = useState<DemoTransactionRecord | null>(
    null
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return currentTransactions.filter((t) => {
      if (typeFilter !== "ALL" && t.transactionType !== typeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        t.reference.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.counterpartyName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [currentTransactions, search, typeFilter]);

  function exportCsv() {
    const header = "Reference,Type,Counterparty,Amount_USD,Status,CreatedAt,Description\n";
    const rows = filtered
      .map((t) =>
        [
          t.reference,
          t.transactionType,
          `"${(t.counterpartyName ?? "").replace(/"/g, '""')}"`,
          t.amount.toFixed(2),
          t.status,
          t.createdAt,
          `"${t.description.replace(/"/g, '""')}"`,
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `vaultline-demo-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!currentUser) return null;

  return (
    <UserPortalShell
      title="Transaction History"
      subtitle="Search, filter, inspect receipts, and export your simulated double-entry ledger."
    >
      <Card>
        <CardHeader className="border-b border-[#e3e8ee] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <CardTitle>Ledger Entries ({filtered.length})</CardTitle>
            <CardDescription>
              Click any transaction row to inspect its receipt.
            </CardDescription>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reference or counterparty..."
                className="pl-9"
              />
            </div>

            <Select
              aria-label="Filter transactions by type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="sm:w-44"
            >
              <option value="ALL">All Types</option>
              <option value="DEMO_TOPUP">DEMO_TOPUP</option>
              <option value="TRANSFER_OUT">TRANSFER_OUT</option>
              <option value="TRANSFER_IN">TRANSFER_IN</option>
              <option value="CREDIT">CREDIT</option>
              <option value="ADMIN_ADJUSTMENT">ADMIN_ADJUSTMENT</option>
            </Select>

            <Button type="button" variant="outline" size="sm" onClick={exportCsv}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#64748b]">
                No transactions match the selected filters.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#e3e8ee] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                  <tr>
                    <th className="px-5 py-3">Reference &amp; Date</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Counterparty / Note</th>
                    <th className="px-5 py-3 text-right">Amount (USD)</th>
                    <th className="px-5 py-3 text-right">Display ({displayCurrency})</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3e8ee]">
                  {filtered.map((t) => {
                    const credit = isCreditType(t.transactionType, t.amount);
                    return (
                      <tr
                        key={t.id}
                        onClick={() => setSelectedTx(t)}
                        className="hover:bg-[#f8fafd] cursor-pointer"
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-mono text-xs font-semibold text-[#0066ff]">
                            {t.reference}
                          </p>
                          <p className="text-[11px] text-[#64748b]">
                            {new Date(t.createdAt).toLocaleString()}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant="neutral">
                            {t.transactionType.replace(/_/g, " ")}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0a2540]">
                            {t.counterpartyName ?? "Vaultline Ledger"}
                          </p>
                          <p className="text-xs text-[#64748b]">{t.description}</p>
                        </td>
                        <td
                          className={`px-5 py-3.5 text-right font-mono font-semibold tabular-nums ${
                            credit ? "text-emerald-700" : "text-[#0a2540]"
                          }`}
                        >
                          {credit ? "+" : "-"}
                          {formatMoney(Math.abs(t.amount), "USD")}
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono text-xs text-[#64748b]">
                          ≈{" "}
                          {formatMoney(
                            convertUsdToDisplay(Math.abs(t.amount), displayCurrency),
                            displayCurrency
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant="success">{t.status}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </CardContent>
      </Card>

      <Modal open={Boolean(selectedTx)} onOpenChange={(o) => !o && setSelectedTx(null)}>
        <ModalContent
          title={`Demo Transaction Receipt · ${selectedTx?.reference ?? ""}`}
          description="Simulated ledger receipt stored in browser IndexedDB."
        >
          {selectedTx && (
            <div className="space-y-4 text-xs">
              <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-4 space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Reference</span>
                  <span className="font-mono font-bold text-[#0a2540]">
                    {selectedTx.reference}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Type</span>
                  <span className="font-semibold">
                    {selectedTx.transactionType.replace(/_/g, " ")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Counterparty</span>
                  <span className="font-semibold">
                    {selectedTx.counterpartyName ?? "System Ledger"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">USD Amount</span>
                  <span className="font-mono font-bold text-[#0066ff]">
                    {formatMoney(Math.abs(selectedTx.amount), "USD")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#64748b]">Timestamp</span>
                  <span>{new Date(selectedTx.createdAt).toLocaleString()}</span>
                </div>
              </div>
              <p className="text-[#64748b]">{selectedTx.description}</p>
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => setSelectedTx(null)}>
                  Close Receipt
                </Button>
              </div>
            </div>
          )}
        </ModalContent>
      </Modal>
    </UserPortalShell>
  );
}

export default function TransactionHistoryPage() {
  return (
    <DemoRouteGuard requiredRole="USER">
      <TransactionHistoryContent />
    </DemoRouteGuard>
  );
}
