import React from "react";

/**
 * Original copyright-free geometric fintech vector icons crafted specifically
 * for Vaultline. No third-party trademarked logos or proprietary brand icons.
 */

export function VaultShieldGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 3L5 7.5V15.2C5 21.8 9.7 27.6 16 29.5C22.3 27.6 27 21.8 27 15.2V7.5L16 3Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <rect x="11.5" y="13.5" width="9" height="7" rx="1.8" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M13.2 13.5V11.3C13.2 9.75 14.45 8.5 16 8.5C17.55 8.5 18.8 9.75 18.8 11.3V13.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DoubleEntryGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="5" width="25" height="22" rx="4" stroke="currentColor" strokeWidth="1.75" />
      <path d="M16 5V27" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.5 2.5" />
      <path d="M7.5 12H12.5M7.5 16H11M7.5 20H12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M19.5 12H24.5M21 16H24.5M19.5 20H24.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function CorridorGlobeGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="11.5" stroke="currentColor" strokeWidth="1.75" />
      <ellipse cx="16" cy="16" rx="5.5" ry="11.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4.8 12.5H27.2M4.8 19.5H27.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="22.5" cy="9.5" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function CurrencyPrismGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="13" cy="16" r="8.5" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M19.5 8.5C23.6 9.4 26.5 12.4 26.5 16C26.5 19.6 23.6 22.6 19.5 23.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M13 11.5V20.5M15.4 13.4C15.4 12.5 14.3 12 13 12C11.7 12 10.6 12.6 10.6 13.5C10.6 15.2 15.4 14.8 15.4 16.7C15.4 17.7 14.3 18.3 13 18.3C11.7 18.3 10.6 17.7 10.6 16.9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function KycVaultGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="6" width="24" height="20" rx="3.5" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="11.5" cy="14" r="2.6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7.5 21C8.3 18.8 10 18 11.5 18C13 18 14.7 18.8 15.5 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M18.5 12.5H24M18.5 16.5H24M18.5 20.5H22" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function HashVerifyGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect x="4.5" y="4.5" width="9" height="9" rx="2.2" stroke="currentColor" strokeWidth="1.75" />
      <rect x="18.5" y="18.5" width="9" height="9" rx="2.2" stroke="currentColor" strokeWidth="1.75" />
      <rect x="18.5" y="4.5" width="9" height="9" rx="2.2" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
      <path d="M13.5 9H18.5M9 13.5V23H18.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function VaultBrandMark({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.5 7L12 3.5L19.5 7V12.6C19.5 17.3 16.2 20.4 12 21.5C7.8 20.4 4.5 17.3 4.5 12.6V7Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 10.5L12 16L15.5 10.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GoogleColorIcon({ className = "h-4.5 w-4.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.21-2.27H12v4.51h6.44a5.51 5.51 0 0 1-2.39 3.62v3.01h3.87c2.26-2.08 3.57-5.15 3.57-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
      />
    </svg>
  );
}
