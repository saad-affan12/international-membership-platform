"use client";

import { useMemo, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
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
import { useDemoPlatform } from "@/context/prototype-state";

function NotificationsContent() {
  const {
    currentUser,
    currentNotifications,
    unreadNotificationCount,
    markNotificationRead,
    markNotificationsRead,
  } = useDemoPlatform();
  const [filter, setFilter] = useState<"ALL" | "UNREAD" | "COMPLIANCE" | "IN_APP">("ALL");

  const visible = useMemo(() => {
    return currentNotifications.filter((n) => {
      if (filter === "UNREAD") return !n.isRead;
      if (filter === "COMPLIANCE") return n.channel === "COMPLIANCE";
      if (filter === "IN_APP") return n.channel === "IN_APP";
      return true;
    });
  }, [currentNotifications, filter]);

  if (!currentUser) return null;

  return (
    <UserPortalShell
      title="Notifications Center"
      subtitle="Live account alerts for transfers, compliance decisions, and platform broadcasts."
    >
      <Card>
        <CardHeader className="border-b border-[#e2e8f0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-[#0066ff]" />
              Inbox ({unreadNotificationCount} unread)
            </CardTitle>
            <CardDescription>Click any notification card to mark it as read.</CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["ALL", "UNREAD", "COMPLIANCE", "IN_APP"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  filter === f
                    ? "bg-[#0a2540] border-[#0a2540] text-white"
                    : "bg-white border-[#e2e8f0] text-[#425466]"
                }`}
              >
                {f.replace("_", " ")}
              </button>
            ))}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void markNotificationsRead()}
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Mark All Read
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4 space-y-3">
          {visible.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#64748b]">
              No notifications match the selected view.
            </div>
          ) : (
            visible.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => void markNotificationRead(n.id)}
                className={`w-full text-left rounded-2xl border p-4 transition-all cursor-pointer space-y-1.5 ${
                  n.isRead
                    ? "border-[#e2e8f0] bg-white"
                    : "border-[#bfdbfe] bg-[#eff6ff]/70 shadow-2xs"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#0a2540]">{n.title}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant="neutral" className="text-[10px]">
                      {n.channel.replace(/_/g, " ")}
                    </Badge>
                    <Badge variant={n.isRead ? "neutral" : "blue"} className="text-[10px]">
                      {n.isRead ? "READ" : "UNREAD"}
                    </Badge>
                  </div>
                </div>
                <p className="text-xs text-[#425466] leading-relaxed">{n.body}</p>
                <p className="text-[10px] font-mono text-[#64748b]">
                  {new Date(n.createdAt).toLocaleString()}
                </p>
              </button>
            ))
          )}
        </CardContent>
      </Card>
    </UserPortalShell>
  );
}

export default function NotificationsPage() {
  return (
    <DemoRouteGuard requiredRole="USER">
      <NotificationsContent />
    </DemoRouteGuard>
  );
}
