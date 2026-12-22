import React from "react";
import type { DisplayCurrency } from "@/data/currencies";
import { cn } from "@/lib/utils";

export const CURRENCY_TO_COUNTRY: Record<DisplayCurrency, string> = {
  USD: "US",
  AED: "AE",
  SAR: "SA",
  QAR: "QA",
  INR: "IN",
  PKR: "PK",
};

/**
 * Crisp cross-platform inline SVG national flags so Windows, macOS, and Linux
 * render consistent high-craft flag icons instead of two-letter fallback glyphs.
 */
export function FlagIcon({
  countryCode,
  className = "h-4 w-5",
  rounded = "rounded-[3px]",
}: {
  countryCode: string;
  className?: string;
  rounded?: string;
}) {
  const code = countryCode.toUpperCase();

  return (
    <span
      className={cn(
        "inline-flex shrink-0 overflow-hidden ring-1 ring-black/10 shadow-2xs",
        rounded,
        className
      )}
      aria-hidden="true"
    >
      {code === "AE" && (
        <svg viewBox="0 0 24 18" className="h-full w-full">
          <rect width="24" height="6" y="0" fill="#00732F" />
          <rect width="24" height="6" y="6" fill="#FFFFFF" />
          <rect width="24" height="6" y="12" fill="#000000" />
          <rect width="6.5" height="18" x="0" y="0" fill="#FF0000" />
        </svg>
      )}
      {code === "SA" && (
        <svg viewBox="0 0 24 18" className="h-full w-full">
          <rect width="24" height="18" fill="#006C35" />
          <path d="M6 7.5H18M7.5 5.5V9.2M10.5 5.5V9.2M13.5 5.5V9.2M16.5 6.2V9.2" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M6.5 12.2H17.5M15.5 11.2L17.5 12.2L16 13.4" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {code === "QA" && (
        <svg viewBox="0 0 24 18" className="h-full w-full">
          <rect width="24" height="18" fill="#8A1538" />
          <path d="M0 0H7.2L9 1.5L7.2 3L9 4.5L7.2 6L9 7.5L7.2 9L9 10.5L7.2 12L9 13.5L7.2 15L9 16.5L7.2 18H0V0Z" fill="#FFFFFF" />
        </svg>
      )}
      {code === "IN" && (
        <svg viewBox="0 0 24 18" className="h-full w-full">
          <rect width="24" height="6" y="0" fill="#FF9933" />
          <rect width="24" height="6" y="6" fill="#FFFFFF" />
          <rect width="24" height="6" y="12" fill="#138808" />
          <circle cx="12" cy="9" r="2.2" fill="none" stroke="#000080" strokeWidth="0.9" />
          <circle cx="12" cy="9" r="0.6" fill="#000080" />
        </svg>
      )}
      {code === "PK" && (
        <svg viewBox="0 0 24 18" className="h-full w-full">
          <rect width="24" height="18" fill="#01411C" />
          <rect width="6" height="18" x="0" fill="#FFFFFF" />
          <circle cx="15" cy="9" r="4.2" fill="#FFFFFF" />
          <circle cx="16.2" cy="8.1" r="3.4" fill="#01411C" />
          <circle cx="16.8" cy="7.6" r="1" fill="#FFFFFF" />
        </svg>
      )}
      {code === "US" && (
        <svg viewBox="0 0 24 18" className="h-full w-full">
          <rect width="24" height="18" fill="#FFFFFF" />
          <rect width="24" height="2" y="0" fill="#B22234" />
          <rect width="24" height="2" y="4" fill="#B22234" />
          <rect width="24" height="2" y="8" fill="#B22234" />
          <rect width="24" height="2" y="12" fill="#B22234" />
          <rect width="24" height="2" y="16" fill="#B22234" />
          <rect width="11" height="10" x="0" y="0" fill="#3C3B6E" />
          <circle cx="3" cy="3" r="0.7" fill="#FFFFFF" />
          <circle cx="6" cy="3" r="0.7" fill="#FFFFFF" />
          <circle cx="9" cy="3" r="0.7" fill="#FFFFFF" />
          <circle cx="4.5" cy="5.5" r="0.7" fill="#FFFFFF" />
          <circle cx="7.5" cy="5.5" r="0.7" fill="#FFFFFF" />
          <circle cx="3" cy="7.8" r="0.7" fill="#FFFFFF" />
          <circle cx="6" cy="7.8" r="0.7" fill="#FFFFFF" />
          <circle cx="9" cy="7.8" r="0.7" fill="#FFFFFF" />
        </svg>
      )}
      {code === "GB" && (
        <svg viewBox="0 0 24 18" className="h-full w-full">
          <rect width="24" height="18" fill="#012169" />
          <path d="M0 0L24 18M24 0L0 18" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M0 0L24 18M24 0L0 18" stroke="#C8102E" strokeWidth="1.4" />
          <path d="M12 0V18M0 9H24" stroke="#FFFFFF" strokeWidth="4.8" />
          <path d="M12 0V18M0 9H24" stroke="#C8102E" strokeWidth="2.6" />
        </svg>
      )}
      {code === "SG" && (
        <svg viewBox="0 0 24 18" className="h-full w-full">
          <rect width="24" height="9" y="0" fill="#EF3340" />
          <rect width="24" height="9" y="9" fill="#FFFFFF" />
          <circle cx="6" cy="4.5" r="2.7" fill="#FFFFFF" />
          <circle cx="7" cy="4.5" r="2.2" fill="#EF3340" />
          <circle cx="8.6" cy="4.5" r="0.7" fill="#FFFFFF" />
        </svg>
      )}
      {code === "CH" && (
        <svg viewBox="0 0 24 18" className="h-full w-full">
          <rect width="24" height="18" fill="#D52B1E" />
          <rect x="10.2" y="3.5" width="3.6" height="11" fill="#FFFFFF" />
          <rect x="6.5" y="7.2" width="11" height="3.6" fill="#FFFFFF" />
        </svg>
      )}
      {code === "DE" && (
        <svg viewBox="0 0 24 18" className="h-full w-full">
          <rect width="24" height="6" y="0" fill="#000000" />
          <rect width="24" height="6" y="6" fill="#DD0000" />
          <rect width="24" height="6" y="12" fill="#FFCE00" />
        </svg>
      )}
      {!["AE", "SA", "QA", "IN", "PK", "US", "GB", "SG", "CH", "DE"].includes(code) && (
        <svg viewBox="0 0 24 18" className="h-full w-full">
          <rect width="24" height="18" fill="#E2E8F0" />
          <text x="12" y="12" fontSize="8" textAnchor="middle" fill="#0A2540" fontWeight="bold">
            {code.slice(0, 2)}
          </text>
        </svg>
      )}
    </span>
  );
}

export function CurrencyFlagIcon({
  currency,
  className = "h-4 w-5",
}: {
  currency: DisplayCurrency;
  className?: string;
}) {
  return <FlagIcon countryCode={CURRENCY_TO_COUNTRY[currency] ?? "US"} className={className} />;
}
