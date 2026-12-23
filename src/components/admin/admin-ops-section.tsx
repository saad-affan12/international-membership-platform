"use client";

import { useMemo, useState } from "react";
import { Check, Download, RotateCcw, Search, Send } from "lucide-react";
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
import { NoticeBanner } from "@/components/ui/alert";
import { useDemoPlatform } from "@/context/prototype-state";
import type { DemoNotificationRecord } from "@/lib/repositories/demo-repository";

export function AdminNotificationsSection() {
  const {
    snapshot,
    adminBroadcastNotification,
    adminResolveSupportTicket,
  } = useDemoPlatform();

  const [targetUserId, setTargetUserId] = useState("ALL");
  const [channel, setChannel] =
    useState<DemoNotificationRecord["channel"]>("ADMIN_BROADCAST");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [notice, setNotice] = useState<{
    tone: "success" | "danger";
    text: string;
  } | null>(null);

  const memberUsers = snapshot.users.filter((u) => u.role === "USER");
  const tickets = snapshot.supportTickets ?? [];

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const res = await adminBroadcastNotification({
      targetUserId,
      title,
      body,
      channel,
    });
    if (!res.ok) {
      setNotice({ tone: "danger", text: res.error ?? "Failed to send notification." });
    } else {
      setNotice({
        tone: "success",
        text: `Notification delivered cleanly to ${res.data?.count} user inbox(es) in IndexedDB!`,
      });
      setTitle("");
      setBody("");
    }
  }

  return (
    <AdminPortalShell
      title="Notifications Management & Support Desk"
      subtitle="Broadcast platform alerts directly into member notification inboxes and resolve customer support tickets."
    >
      {notice && <NoticeBanner tone={notice.tone}>{notice.text}</NoticeBanner>}

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-6">
          <CardHeader className="border-b border-[#e3e8ee]">
            <CardTitle>Send Notification to Members</CardTitle>
            <CardDescription>
              Delivered immediately to targeted user inboxes.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleSend} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="nt-rec">Recipient</Label>
                  <Select
                    id="nt-rec"
                    value={targetUserId}
                    onChange={(e) => setTargetUserId(e.target.value)}
                  >
                    <option value="ALL">All Standard Users ({memberUsers.length})</option>
                    {memberUsers.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.fullName} ({u.email})
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="nt-ch">Channel Tag</Label>
                  <Select
                    id="nt-ch"
                    value={channel}
                    onChange={(e) =>
                      setChannel(e.target.value as DemoNotificationRecord["channel"])
                    }
                  >
                    <option value="ADMIN_BROADCAST">Admin Broadcast</option>
                    <option value="COMPLIANCE">Compliance Alert</option>
                    <option value="IN_APP">In-App Notice</option>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="nt-title">Notification Title</Label>
                <Input
                  id="nt-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Scheduled FX Display Update"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="nt-body">Message Body</Label>
                <textarea
                  id="nt-body"
                  rows={4}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write an informative message for your members..."
                  className="w-full rounded-lg border border-[#d2dae4] bg-white px-3 py-2 text-sm text-[#0a2540] focus:border-[#0066ff] focus:outline-none focus:ring-2 focus:ring-[#0066ff]/20"
                />
              </div>

              <Button type="submit" variant="accent" className="w-full">
                <Send className="h-4 w-4" />
                Dispatch Notification
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="border-b border-[#e3e8ee]">
            <CardTitle>Member Support Tickets ({tickets.length})</CardTitle>
            <CardDescription>
              Inquiries opened from the user Help &amp; Support page.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 divide-y divide-[#e3e8ee]">
            {tickets.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#64748b]">
                No support tickets yet.
              </div>
            ) : (
              tickets.map((t) => (
                <div key={t.id} className="p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#0a2540]">
                      <span className="font-mono text-[#0066ff] mr-2">
                        {t.reference}
                      </span>
                      {t.subject}
                    </span>
                    <Badge variant={t.status === "RESOLVED" ? "success" : "warning"}>
                      {t.status}
                    </Badge>
                  </div>
                  <p className="text-[#425466]">{t.message}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-mono text-[11px] text-[#64748b]">
                      {t.userEmail} · {t.category}
                    </span>
                    {t.status !== "RESOLVED" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          await adminResolveSupportTicket(t.id);
                          setNotice({
                            tone: "success",
                            text: `Ticket ${t.reference} marked Resolved and member notified.`,
                          });
                        }}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Mark Resolved
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </AdminPortalShell>
  );
}

export function AdminAuditLogsSection() {
  const { snapshot } = useDemoPlatform();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snapshot.auditLogs.filter((log) => {
      if (roleFilter !== "ALL" && log.actorRole !== roleFilter) return false;
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.description.toLowerCase().includes(q) ||
        log.actorEmail.toLowerCase().includes(q)
      );
    });
  }, [snapshot.auditLogs, search, roleFilter]);

  function exportCsv() {
    const header = "Timestamp,ActorEmail,Role,Action,Description\n";
    const rows = filtered
      .map((l) =>
        [
          l.createdAt,
          l.actorEmail,
          l.actorRole,
          l.action,
          `"${l.description.replace(/"/g, '""')}"`,
        ].join(",")
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vaultline-demo-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AdminPortalShell
      title="Audit Logs"
      subtitle="Immutable demonstration trail of authentication, KYC decisions, transfers, and administrative changes."
    >
      <Card>
        <CardHeader className="border-b border-[#e3e8ee] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <CardTitle>Audit Stream ({filtered.length} Events)</CardTitle>
            <CardDescription>Persisted cleanly inside IndexedDB.</CardDescription>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search action, actor, description..."
                className="pl-9"
              />
            </div>
            <Select
              aria-label="Filter by actor role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="sm:w-40"
            >
              <option value="ALL">All Roles</option>
              <option value="ADMIN">ADMIN</option>
              <option value="USER">USER</option>
            </Select>
            <Button size="sm" variant="outline" onClick={exportCsv}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0 divide-y divide-[#e3e8ee]">
          {filtered.map((log) => (
            <div key={log.id} className="p-4 space-y-1 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-bold text-[#0a2540]">
                  {log.action}
                </span>
                <span className="text-[#697386]">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-[#425466]">{log.description}</p>
              <p className="font-mono text-[11px] text-[#697386]">
                Actor: {log.actorEmail} ({log.actorRole})
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </AdminPortalShell>
  );
}

export function AdminPlatformSettingsSection() {
  const {
    snapshot,
    adminUpdatePlatformSettings,
    resetDemoDatabase,
  } = useDemoPlatform();

  const [allowReg, setAllowReg] = useState(
    snapshot.platformSettings.allowNewRegistrations
  );
  const [reqVerify, setReqVerify] = useState(
    snapshot.platformSettings.requireEmailVerificationForLogin
  );
  const [topUpLimit, setTopUpLimit] = useState(
    String(snapshot.platformSettings.demoTopUpLimitUsd)
  );
  const [noticeText, setNoticeText] = useState(
    snapshot.platformSettings.maintenanceNotice
  );
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    await adminUpdatePlatformSettings({
      allowNewRegistrations: allowReg,
      requireEmailVerificationForLogin: reqVerify,
      demoTopUpLimitUsd: Math.max(100, Number(topUpLimit) || 5000),
      maintenanceNotice: noticeText.trim(),
    });
    setSavedMsg("Platform settings saved to IndexedDB and applied across user portals.");
  }

  return (
    <AdminPortalShell
      title="Platform Settings"
      subtitle="Configure registration policies, demo funding caps, customer portal banners, and database reset controls."
    >
      {savedMsg && <NoticeBanner tone="success">{savedMsg}</NoticeBanner>}

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-7">
          <CardHeader className="border-b border-[#e3e8ee]">
            <CardTitle>Demo Policy Controls</CardTitle>
            <CardDescription>
              Interactive settings stored in IndexedDB and respected live across portals.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleSave} className="space-y-4">
              <label className="flex items-center justify-between gap-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-4 cursor-pointer">
                <div>
                  <p className="text-sm font-bold text-[#0a2540]">
                    Allow New User Registrations
                  </p>
                  <p className="text-xs text-[#64748b]">
                    When disabled, the /register endpoint blocks new demo sign-ups.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={allowReg}
                  onChange={(e) => setAllowReg(e.target.checked)}
                  className="h-4.5 w-4.5 accent-[#0066ff]"
                />
              </label>

              <label className="flex items-center justify-between gap-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafd] p-4 cursor-pointer">
                <div>
                  <p className="text-sm font-bold text-[#0a2540]">
                    Require Email Verification Before Login
                  </p>
                  <p className="text-xs text-[#64748b]">
                    Turn on to enforce clicking the /verify-email link before signing in.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={reqVerify}
                  onChange={(e) => setReqVerify(e.target.checked)}
                  className="h-4.5 w-4.5 accent-[#0066ff]"
                />
              </label>

              <div className="space-y-1.5">
                <Label htmlFor="ps-limit">Max Demo Top-Up Faucet Limit (USD)</Label>
                <Input
                  id="ps-limit"
                  type="number"
                  min="100"
                  value={topUpLimit}
                  onChange={(e) => setTopUpLimit(e.target.value)}
                  className="font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ps-banner">
                  Customer Portal Announcement Banner (Optional)
                </Label>
                <Input
                  id="ps-banner"
                  value={noticeText}
                  onChange={(e) => setNoticeText(e.target.value)}
                  placeholder="e.g. Scheduled UAE exchange rate update at 18:00 GST"
                />
              </div>

              <Button type="submit" variant="accent">
                Save Settings to IndexedDB
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Architecture &amp; Reset</CardTitle>
              <CardDescription>
                IndexedDB repository status &amp; clean demo reset.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-[#425466]">
              <NoticeBanner tone="info" title="IDemoRepository Abstraction">
                Data currently persists locally via IndexedDB for zero-config demonstrations. Swapping in PostgreSQL via Prisma requires no UI changes.
              </NoticeBanner>
              <NoticeBanner tone="warning" title="Demo-Only RBAC Reminder">
                Client-side IndexedDB role checks are strictly for client presentation and do not replace production backend enforcement.
              </NoticeBanner>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={async () => {
                  await resetDemoDatabase();
                  setSavedMsg(
                    "Local IndexedDB demo database restored cleanly to initial seed."
                  );
                }}
              >
                <RotateCcw className="h-4 w-4" />
                Reset Demo Data to Initial Seed
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Stage 6 SAP Integration Placeholder
              </CardTitle>
              <CardDescription>
                Requires client SAP S/4HANA or ECC specs before implementation.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-[#64748b] space-y-2">
              <div className="flex justify-between border-b border-[#e2e8f0] pb-2">
                <span>SAP OData / RFC Adapter</span>
                <Badge variant="neutral">Placeholder Ready</Badge>
              </div>
              <div className="flex justify-between">
                <span>Email / SMS / WhatsApp Channels</span>
                <Badge variant="blue">Simulated Locally</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminPortalShell>
  );
}
