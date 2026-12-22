export type DisplayCurrency = "USD" | "AED" | "SAR" | "QAR" | "INR" | "PKR";

export interface CurrencyRateMeta {
  code: DisplayCurrency;
  name: string;
  country: string;
  rateFromUsd: number;
  decimals: number;
  isPrimaryAccounting: boolean;
}

/**
 * Clearly labelled Demo Exchange-Rate Service for Stage 1.
 * USD is the sole accounting ledger currency; all other currencies are display-only equivalents.
 */
export const DEMO_EXCHANGE_RATE_UPDATED_AT = "2026-12-22T15:45:00Z";
export const DEMO_EXCHANGE_RATE_SOURCE = "Demo Exchange Rate Service (Simulated Reference Feed)";

export const SUPPORTED_DISPLAY_CURRENCIES: Record<DisplayCurrency, CurrencyRateMeta> = {
  USD: {
    code: "USD",
    name: "US Dollar (Accounting Ledger)",
    country: "United States / Global",
    rateFromUsd: 1.0,
    decimals: 2,
    isPrimaryAccounting: true,
  },
  AED: {
    code: "AED",
    name: "UAE Dirham",
    country: "United Arab Emirates",
    rateFromUsd: 3.6725,
    decimals: 2,
    isPrimaryAccounting: false,
  },
  SAR: {
    code: "SAR",
    name: "Saudi Riyal",
    country: "Saudi Arabia",
    rateFromUsd: 3.75,
    decimals: 2,
    isPrimaryAccounting: false,
  },
  QAR: {
    code: "QAR",
    name: "Qatari Riyal",
    country: "Qatar",
    rateFromUsd: 3.64,
    decimals: 2,
    isPrimaryAccounting: false,
  },
  INR: {
    code: "INR",
    name: "Indian Rupee",
    country: "India",
    rateFromUsd: 84.45,
    decimals: 2,
    isPrimaryAccounting: false,
  },
  PKR: {
    code: "PKR",
    name: "Pakistani Rupee",
    country: "Pakistan",
    rateFromUsd: 278.5,
    decimals: 2,
    isPrimaryAccounting: false,
  },
};

export const DISPLAY_CURRENCY_LIST = Object.values(SUPPORTED_DISPLAY_CURRENCIES);

export function convertUsdToDisplay(
  usdAmount: number,
  target: DisplayCurrency
): number {
  const rate = SUPPORTED_DISPLAY_CURRENCIES[target]?.rateFromUsd ?? 1;
  return usdAmount * rate;
}

export function formatMoney(
  amount: number,
  currency: DisplayCurrency = "USD"
): string {
  const meta = SUPPORTED_DISPLAY_CURRENCIES[currency] ?? SUPPORTED_DISPLAY_CURRENCIES.USD;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: meta.code,
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(amount);
}

export const INTERNATIONAL_COUNTRIES = [
  { code: "AE", name: "United Arab Emirates", dial: "+971" },
  { code: "SA", name: "Saudi Arabia", dial: "+966" },
  { code: "QA", name: "Qatar", dial: "+974" },
  { code: "IN", name: "India", dial: "+91" },
  { code: "PK", name: "Pakistan", dial: "+92" },
  { code: "GB", name: "United Kingdom", dial: "+44" },
  { code: "US", name: "United States", dial: "+1" },
  { code: "SG", name: "Singapore", dial: "+65" },
  { code: "CH", name: "Switzerland", dial: "+41" },
  { code: "DE", name: "Germany", dial: "+49" },
];

