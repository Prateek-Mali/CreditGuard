export type CurrencyCode = "USD" | "INR" | "EUR" | "GBP" | "AED" | "SGD";

export const EXCHANGE_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  INR: 83,
  EUR: 0.92,
  GBP: 0.79,
  AED: 3.67,
  SGD: 1.34,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: "$",
  INR: "₹",
  EUR: "€",
  GBP: "£",
  AED: "AED ",
  SGD: "SGD ",
};

export const CURRENCY_LOCALES: Record<CurrencyCode, string> = {
  USD: "en-US",
  INR: "en-IN",
  EUR: "de-DE",
  GBP: "en-GB",
  AED: "en-AE",
  SGD: "en-SG",
};

export const CURRENCY_FLAGS: Record<CurrencyCode, string> = {
  INR: "🇮🇳",
  USD: "🇺🇸",
  EUR: "🇪🇺",
  GBP: "🇬🇧",
  AED: "🇦🇪",
  SGD: "🇸🇬",
};

export const CURRENCY_NAMES: Record<CurrencyCode, string> = {
  INR: "Indian Rupee",
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  AED: "UAE Dirham",
  SGD: "Singapore Dollar",
};

export const CURRENCY_LIST: CurrencyCode[] = ["INR", "USD", "EUR", "GBP", "AED", "SGD"];

// User currency -> USD (before sending to ML model)
export function toUSD(amount: number, currency: CurrencyCode): number {
  return amount / EXCHANGE_RATES[currency];
}

// USD -> User currency (for displaying output)
export function fromUSD(usdAmount: number, currency: CurrencyCode): number {
  return usdAmount * EXCHANGE_RATES[currency];
}

// Format any amount in user's selected currency
export function formatCurrency(amount: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
    style: "currency",
    currency: currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

// For PDF (strips symbols that corrupt in PDF fonts)
export function formatCurrencyPDF(amount: number, currency: CurrencyCode): string {
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${currency} ${formatted}`;
}

const CG_CURRENCY_KEY = "cg_currency";

export function getStoredCurrency(): CurrencyCode {
  const stored = typeof window !== "undefined" ? window.localStorage.getItem(CG_CURRENCY_KEY) : null;
  if (stored && CURRENCY_LIST.includes(stored as CurrencyCode)) {
    return stored as CurrencyCode;
  }
  return "INR";
}

export function setStoredCurrency(currency: CurrencyCode) {
  window.localStorage.setItem(CG_CURRENCY_KEY, currency);
}
