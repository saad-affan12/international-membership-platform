"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export interface DemoToastItem {
  id: string;
  tone: "success" | "info" | "warning";
  title: string;
  message: string;
}

export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: DemoToastItem[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon =
            t.tone === "success"
              ? CheckCircle2
              : t.tone === "warning"
              ? AlertCircle
              : Info;
          const borderColor =
            t.tone === "success"
              ? "border-emerald-200 bg-white"
              : t.tone === "warning"
              ? "border-amber-200 bg-white"
              : "border-[#bfdbfe] bg-white";
          const iconColor =
            t.tone === "success"
              ? "text-emerald-600 bg-emerald-50"
              : t.tone === "warning"
              ? "text-amber-600 bg-amber-50"
              : "text-[#0066ff] bg-[#eff6ff]";

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-3.5 shadow-xl ${borderColor}`}
            >
              <div
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconColor}`}
              >
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="text-xs font-bold text-[#0a2540]">{t.title}</p>
                <p className="text-[11px] leading-snug text-[#425466]">
                  {t.message}
                </p>
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => onDismiss(t.id)}
                className="rounded-lg p-1 text-[#64748b] hover:bg-[#f1f5f9] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
