import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Lock, Zap, BarChart3 } from "lucide-react";
import {
  CURRENCY_LIST,
  CURRENCY_SYMBOLS,
  getStoredCurrency,
  setStoredCurrency,
  type CurrencyCode,
} from "@/lib/currency";

export default function HomePage() {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");

  useEffect(() => {
    setCurrency(getStoredCurrency());
  }, []);

  function handleSelect(c: CurrencyCode) {
    setCurrency(c);
    setStoredCurrency(c);
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Navbar */}
      <nav className="border-b border-slate-100">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <span className="text-lg font-semibold tracking-tight" style={{ color: "#1B2B5E" }}>
            CreditGuard
          </span>
          <Link
            to="/assessment"
            className="rounded-full px-5 py-2 text-sm font-medium text-white transition hover:opacity-90"
            style={{ backgroundColor: "#1B2B5E" }}
          >
            Check Eligibility →
          </Link>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-2xl px-6 pt-24 pb-16 text-center">
          <p className="text-xs font-medium uppercase tracking-wide text-[#888888]">
            Free &middot; Instant &middot; Private
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-[#1B2B5E] sm:text-5xl">
            Will your loan get approved?
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[#888888]">
            Answer 10 simple questions and get an instant risk assessment based on real loan
            data.
          </p>
          <Link
            to="/assessment"
            className="mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-medium text-white transition hover:opacity-90"
            style={{ backgroundColor: "#1B2B5E" }}
          >
            Check My Eligibility <ArrowRight size={18} />
          </Link>
        </section>

        {/* Currency selector */}
        <section className="mx-auto max-w-2xl px-6 pb-20 text-center">
          <p className="mb-3 text-sm text-[#888888]">Your currency:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {CURRENCY_LIST.map((c) => (
              <button
                key={c}
                onClick={() => handleSelect(c)}
                className={`rounded-full border px-4 py-1.5 text-sm transition ${
                  currency === c
                    ? "border-[#1B2B5E] text-[#1B2B5E]"
                    : "border-slate-200 text-[#333333] hover:border-slate-300"
                }`}
              >
                {CURRENCY_SYMBOLS[c].trim() === c ? c : `${CURRENCY_SYMBOLS[c].trim()} ${c}`}
              </button>
            ))}
          </div>
        </section>

        {/* Trust signals */}
        <section className="mx-auto max-w-2xl px-6 pb-24">
          <div className="flex flex-col items-center justify-center gap-10 sm:flex-row sm:gap-16">
            {[
              { icon: Lock, label: "Private" },
              { icon: Zap, label: "Instant" },
              { icon: BarChart3, label: "Data-driven" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <Icon size={22} className="text-[#1B2B5E]" strokeWidth={1.75} />
                <span className="text-sm text-[#888888]">{label}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-100 py-8 text-center">
        <p className="text-xs text-[#888888]">For educational purposes only. Not financial advice.</p>
      </footer>
    </div>
  );
}
