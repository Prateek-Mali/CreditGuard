import { CURRENCY_FLAGS, type CurrencyCode } from "@/lib/currency";

export function CurrencyBadge({
  currency,
  onClick,
}: {
  currency: CurrencyCode;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 transition"
    >
      <span>{CURRENCY_FLAGS[currency]}</span>
      <span>{currency}</span>
    </button>
  );
}
