import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import {
  CURRENCY_SYMBOLS,
  getStoredCurrency,
  setStoredCurrency,
  toUSD,
  CURRENCY_LIST,
  CURRENCY_FLAGS,
  type CurrencyCode,
} from "@/lib/currency";
import {
  LOAN_INTENT_OPTIONS,
  LOAN_GRADE_OPTIONS,
  LOAN_PERCENT_INCOME_OPTIONS,
  HOME_OWNERSHIP_OPTIONS,
  type LoanFormData,
  type PredictResponse,
} from "@/lib/ml-data";
import { CurrencyBadge } from "@/components/CurrencyBadge";
import { saveAssessment } from "@/lib/assessment-store";
import { API_BASE_URL } from "@/lib/api";

const INCOME_INTEREST_HELPER: Record<CurrencyCode, string> = {
  INR: "Indian personal loan rates: typically 10–14% p.a.",
  USD: "US personal loan rates: typically 6–12% p.a.",
  EUR: "EU personal loan rates: typically 4–10% p.a.",
  GBP: "UK personal loan rates: typically 5–12% p.a.",
  AED: "UAE personal loan rates: typically 4–9% p.a.",
  SGD: "Singapore loan rates: typically 3–8% p.a.",
};
const FOIR_HELPER: Record<CurrencyCode, string> = {
  INR: "RBI FOIR rule: keep total EMIs below 40–50% of income. Banks reject if FOIR exceeds 50–60%.",
  USD: "US lenders: keep Debt-to-Income (DTI) below 43%.",
  EUR: "Keep total loan obligations below 40% of income.",
  GBP: "Keep total loan obligations below 40% of income.",
  AED: "Keep total loan obligations below 40% of income.",
  SGD: "Keep total loan obligations below 40% of income.",
};
const CREDIT_BUREAU_HELPER: Record<CurrencyCode, string> = {
  INR: "In India, CIBIL tracks your history from first loan/credit card.",
  USD: "In the US, Equifax/Experian/TransUnion track your history.",
  GBP: "In the UK, Experian/Equifax track your credit history.",
  AED: "In UAE, Al Etihad Credit Bureau (AECB) tracks your history.",
  EUR: "Local credit bureaus track your credit history.",
  SGD: "Credit Bureau Singapore tracks your credit history.",
};

const DEFAULT_FORM: LoanFormData = {
  person_age: 30,
  monthly_income: 50000,
  person_home_ownership: "RENT",
  person_emp_length: 3,
  loan_intent: "PERSONAL",
  loan_grade: "B",
  loan_amnt: 200000,
  loan_int_rate: 11,
  loan_percent_income: 0.3,
  cb_person_default_on_file: "N",
  cb_person_cred_hist_length: 4,
};

export default function AssessmentPage() {
  const navigate = useNavigate();
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false);
  const [form, setForm] = useState<LoanFormData>(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setCurrency(getStoredCurrency());
  }, []);

  const symbol = CURRENCY_SYMBOLS[currency];

  const loanAmntUSD = toUSD(form.loan_amnt, currency);
  const annualIncomeUSD = toUSD(form.monthly_income * 12, currency);

  function update<K extends keyof LoanFormData>(key: K, value: LoanFormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function empLengthLabel(v: number) {
    if (v === 0) return "Less than 1 year / Unemployed";
    if (v < 1) return "6 months";
    return `${v} years`;
  }

  function empRiskNote(v: number) {
    if (v < 1) return "⚠️ Short employment increases risk";
    if (v < 3) return "🟡 Building stability";
    return "✅ Stable employment — reduces risk";
  }

  function ageRiskNote(v: number) {
    if (v <= 24) return "⚠️ Young borrower — limited credit history";
    if (v <= 45) return "✅ Prime earning years";
    if (v <= 60) return "✅ Experienced borrower";
    return "⚠️ Near retirement — income may vary";
  }

  function credHistLabel(v: number) {
    if (v === 0) return "No credit history (first-time borrower)";
    if (v === 1) return "1 year";
    return `${v} years`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        person_age: form.person_age,
        person_income: Math.round(annualIncomeUSD),
        person_home_ownership: form.person_home_ownership,
        person_emp_length: form.person_emp_length,
        loan_intent: form.loan_intent,
        loan_grade: form.loan_grade,
        loan_amnt: Math.round(loanAmntUSD),
        loan_int_rate: form.loan_int_rate,
        loan_percent_income: form.loan_percent_income,
        cb_person_default_on_file: form.cb_person_default_on_file,
        cb_person_cred_hist_length: form.cb_person_cred_hist_length,
      };

      const res = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Prediction request failed");
      const result: PredictResponse = await res.json();

      saveAssessment({ form, currency, result });
      navigate({ to: "/results" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
              <ArrowLeft size={16} /> Back to home
            </Link>
            <div className="relative">
              <CurrencyBadge currency={currency} onClick={() => setShowCurrencyPicker((s) => !s)} />
              {showCurrencyPicker && (
                <div className="absolute right-0 z-10 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
                  {CURRENCY_LIST.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setCurrency(c);
                        setStoredCurrency(c);
                        setShowCurrencyPicker(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50"
                    >
                      <span>{CURRENCY_FLAGS[c]}</span> {c}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">Loan Risk Assessment</h1>
          <div className="mt-3">
            <div className="h-1.5 w-full rounded-full bg-slate-100">
              <div className="h-1.5 w-1/2 rounded-full bg-indigo-600" />
            </div>
            <p className="mt-1 text-xs text-slate-500">Step 1 of 2 — 50%</p>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            All fields required • Processed locally • Never stored
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl px-4 py-8 space-y-10">
        <p className="rounded-lg bg-slate-50 px-4 py-3 text-xs text-slate-500">
          Our Random Forest model will analyze your 11 inputs across 100 decision trees.
        </p>

        {/* Section A */}
        <section>
          <h2 className="mb-4 text-lg font-bold text-slate-900">💰 About Your Loan</h2>
          <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {/* loan_amnt */}
            <div>
              <label className="block text-sm font-medium text-slate-800">
                How much money do you want to borrow?
              </label>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-slate-500">{symbol}</span>
                <input
                  type="number"
                  value={form.loan_amnt}
                  onChange={(e) => update("loan_amnt", Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                = USD {Math.round(loanAmntUSD).toLocaleString()} (sent to ML model)
              </p>
            </div>

            {/* loan_int_rate */}
            <div>
              <label className="block text-sm font-medium text-slate-800">
                What interest rate are you expecting? (%)
              </label>
              <input
                type="range"
                min={5}
                max={24}
                step={0.1}
                value={form.loan_int_rate}
                onChange={(e) => update("loan_int_rate", Number(e.target.value))}
                className="mt-2 w-full"
              />
              <div className="mt-1 flex justify-between text-sm text-slate-600">
                <span>{form.loan_int_rate.toFixed(1)}% per annum</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">{INCOME_INTEREST_HELPER[currency]}</p>
            </div>

            {/* loan_intent */}
            <div>
              <label className="block text-sm font-medium text-slate-800">
                What will you use this loan for?
              </label>
              <select
                value={form.loan_intent}
                onChange={(e) => update("loan_intent", e.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none"
              >
                {LOAN_INTENT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {/* loan_grade */}
            <div>
              <label className="block text-sm font-medium text-slate-800">
                What is your estimated credit / loan grade?
              </label>
              <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7">
                {LOAN_GRADE_OPTIONS.map((o) => (
                  <button
                    type="button"
                    key={o.value}
                    onClick={() => update("loan_grade", o.value)}
                    className={`rounded-lg border px-2 py-2 text-xs font-medium ${
                      form.loan_grade === o.value
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Not sure? Choose C if you are a first-time borrower. Your bank assigns the final
                grade after verification.
              </p>
            </div>

            {/* loan_percent_income */}
            <div>
              <label className="block text-sm font-medium text-slate-800">
                What % of your monthly income will go toward this EMI?
              </label>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {LOAN_PERCENT_INCOME_OPTIONS.map((o) => (
                  <button
                    type="button"
                    key={o.value}
                    onClick={() => update("loan_percent_income", o.value)}
                    className={`rounded-lg border px-3 py-2 text-left text-sm font-medium ${
                      form.loan_percent_income === o.value
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">{FOIR_HELPER[currency]}</p>
            </div>
          </div>
        </section>

        {/* Section B */}
        <section>
          <h2 className="mb-4 text-lg font-bold text-slate-900">🏦 Your Financial Background</h2>
          <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {/* person_income */}
            <div>
              <label className="block text-sm font-medium text-slate-800">
                What is your monthly take-home income?
              </label>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-slate-500">{symbol}</span>
                <input
                  type="number"
                  value={form.monthly_income}
                  onChange={(e) => update("monthly_income", Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                = USD {Math.round(annualIncomeUSD).toLocaleString()} annual income (sent to ML
                model)
              </p>
            </div>

            {/* person_home_ownership */}
            <div>
              <label className="block text-sm font-medium text-slate-800">
                What is your current housing situation?
              </label>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {HOME_OWNERSHIP_OPTIONS.map((o) => (
                  <button
                    type="button"
                    key={o.value}
                    onClick={() => update("person_home_ownership", o.value)}
                    className={`rounded-lg border px-3 py-2 text-left text-sm font-medium ${
                      form.person_home_ownership === o.value
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                        : "border-slate-200 text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* person_emp_length */}
            <div>
              <label className="block text-sm font-medium text-slate-800">
                How many years have you been continuously employed?
              </label>
              <input
                type="range"
                min={0}
                max={40}
                step={0.5}
                value={form.person_emp_length}
                onChange={(e) => update("person_emp_length", Number(e.target.value))}
                className="mt-2 w-full"
              />
              <div className="mt-1 text-sm text-slate-600">{empLengthLabel(form.person_emp_length)}</div>
              <p className="mt-1 text-xs text-slate-500">{empRiskNote(form.person_emp_length)}</p>
            </div>

            {/* cb_person_default_on_file */}
            <div>
              <label className="block text-sm font-medium text-slate-800">
                Have you ever defaulted on a loan before?
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => update("cb_person_default_on_file", "N")}
                  className={`rounded-lg border px-4 py-3 text-sm font-medium ${
                    form.cb_person_default_on_file === "N"
                      ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  ✅ No — I have always repaid my loans on time
                </button>
                <button
                  type="button"
                  onClick={() => update("cb_person_default_on_file", "Y")}
                  className={`rounded-lg border px-4 py-3 text-sm font-medium ${
                    form.cb_person_default_on_file === "Y"
                      ? "border-red-600 bg-red-50 text-red-700"
                      : "border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  🔴 Yes — I have a prior default on record
                </button>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                ⚠️ A prior default is a strong risk signal in our ML model.
              </p>
            </div>

            {/* cb_person_cred_hist_length */}
            <div>
              <label className="block text-sm font-medium text-slate-800">
                How many years of credit history do you have?
              </label>
              <input
                type="range"
                min={0}
                max={30}
                step={1}
                value={form.cb_person_cred_hist_length}
                onChange={(e) => update("cb_person_cred_hist_length", Number(e.target.value))}
                className="mt-2 w-full"
              />
              <div className="mt-1 text-sm text-slate-600">
                {credHistLabel(form.cb_person_cred_hist_length)}
              </div>
              <p className="mt-1 text-xs text-slate-500">{CREDIT_BUREAU_HELPER[currency]}</p>
            </div>

            {/* person_age */}
            <div>
              <label className="block text-sm font-medium text-slate-800">What is your age?</label>
              <input
                type="range"
                min={18}
                max={75}
                step={1}
                value={form.person_age}
                onChange={(e) => update("person_age", Number(e.target.value))}
                className="mt-2 w-full"
              />
              <div className="mt-1 text-sm text-slate-600">{form.person_age} years</div>
              <p className="mt-1 text-xs text-slate-500">{ageRiskNote(form.person_age)}</p>
            </div>
          </div>
        </section>

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-indigo-600 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-60 transition"
        >
          {submitting ? "Analysing..." : "Analyse My Risk Profile →"}
        </button>
      </form>
    </div>
  );
}
