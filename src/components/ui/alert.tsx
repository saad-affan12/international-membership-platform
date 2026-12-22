import * as React from "react";
import { cn } from "@/lib/utils";

const TONE_MAP = {
  info: "border-[#bfdbfe] bg-[#eff6ff] text-[#0a2540]",
  warning: "border-amber-200 bg-amber-50 text-amber-950",
  danger: "border-rose-200 bg-rose-50 text-rose-950",
  success: "border-emerald-200 bg-emerald-50 text-emerald-950",
  neutral: "border-[#e3e8ee] bg-[#f6f9fc] text-[#0a2540]",
} as const;

export function NoticeBanner({
  tone = "neutral",
  title,
  children,
  icon,
  className,
}: {
  tone?: keyof typeof TONE_MAP;
  title?: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm",
        TONE_MAP[tone],
        className
      )}
    >
      {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
      <div className="space-y-0.5 min-w-0 flex-1">
        {title && <p className="font-semibold leading-snug">{title}</p>}
        <div className="text-sm opacity-90 leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

