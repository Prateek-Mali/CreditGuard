import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Download } from "lucide-react";
import jsPDF from "jspdf";
import {
  CURRENCY_SYMBOLS,
  EXCHANGE_RATES,
  fromUSD,
  formatCurrency,
  formatCurrencyPDF,
  toUSD,
} from "@/lib/currency";
import { FEATURE_IMPORTANCES } from "@/lib/ml-data";
import { loadAssessment, type StoredAssessment } from "@/lib/assessment-store";
import VisualRiskDashboard from "@/components/VisualRiskDashboard";

const GRADE_LABELS: Record<string, string> = {
  A: "🟢 Prime Borrower",
  B: "🟢 Near-Prime",
  C: "🟡 Standard",
  D: "🟡 Sub-Prime",
  E: "🔴 High Risk",
  F: "🔴 Very High Risk",
  G: "⚫ Critical Risk",
};
const GRADES = ["A", "B", "C", "D", "E", "F", "G"];
const maxImportance = Math.max(...FEATURE_IMPORTANCES.map((f) => f.importance));

function sanitizeForPDF(text: string): string {
  return text
    .replace(/₹/g, "Rs.")
    .replace(/€/g, "EUR ")
    .replace(/£/g, "GBP ")
    .replace(/[₹]/g, "Rs.")
    .replace(/[¹]/g, "")
    .replace(/[\u{1F300}-\u{1F9FF}]/gu, "")
    .replace(/[\u{2600}-\u{26FF}]/gu, "")
    .replace(/✅/g, "[LOW RISK]")
    .replace(/🔴/g, "[HIGH RISK]")
    .replace(/⚠️/g, "[CAUTION]")
    .trim();
}

interface RiskFactor {
  label: string;
  positive: boolean;
  note: string;
  importance: number;
}

export default function ResultsPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<StoredAssessment | null>(null);

  useEffect(() => {
    const stored = loadAssessment();
    if (!stored) {
      navigate({ to: "/assessment" });
      return;
    }
    setData(stored);
  }, [navigate]);

  const derived = useMemo(() => {
    if (!data) return null;
    const { form, currency, result } = data;
    const symbol = CURRENCY_SYMBOLS[currency];
    const loanAmntUSD = toUSD(form.loan_amnt, currency);
    const annualIncomeUSD = toUSD(form.monthly_income * 12, currency);
    const monthlyIncomeUSD = annualIncomeUSD / 12;

    const monthlyRate = form.loan_int_rate / 100 / 12;
    const targetEmiUSD = form.loan_percent_income * monthlyIncomeUSD;
    let months = 36;
    if (targetEmiUSD > loanAmntUSD * monthlyRate && monthlyRate > 0) {
      const ratio = 1 - (loanAmntUSD * monthlyRate) / targetEmiUSD;
      if (ratio > 0) {
        months = Math.round(-Math.log(ratio) / Math.log(1 + monthlyRate));
      }
    }
    months = Math.min(360, Math.max(1, months));
    const emiUSD =
      monthlyRate > 0
        ? (loanAmntUSD * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
        : loanAmntUSD / months;
    const emiDisplay = formatCurrency(fromUSD(emiUSD, currency), currency);

    const riskFactors: RiskFactor[] = [];
    riskFactors.push({
      label: "Loan % of Income",
      positive: form.loan_percent_income < 0.3,
      note:
        form.loan_percent_income > 0.5
          ? "Highest risk factor"
          : form.loan_percent_income < 0.3
          ? "Strongest positive signal"
          : "Moderate EMI burden",
      importance: 21.66,
    });
    riskFactors.push({
      label: "Annual Income",
      positive: annualIncomeUSD > 60000,
      note: annualIncomeUSD < 30000 ? "Limited income" : annualIncomeUSD > 60000 ? "Strong income" : "Moderate income",
      importance: 15.82,
    });
    riskFactors.push({
      label: "Interest Rate",
      positive: form.loan_int_rate < 10,
      note: form.loan_int_rate > 15 ? "High rate increases default risk" : form.loan_int_rate < 10 ? "Favorable rate" : "Average rate",
      importance: 14.95,
    });
    riskFactors.push({
      label: "Loan Grade",
      positive: ["A", "B"].includes(form.loan_grade),
      note: ["E", "F", "G"].includes(form.loan_grade) ? "Weak credit grade" : ["A", "B"].includes(form.loan_grade) ? "Strong credit grade" : "Average credit grade",
      importance: 11.38,
    });
    riskFactors.push({
      label: "Loan Amount vs Income",
      positive: loanAmntUSD < 0.3 * annualIncomeUSD,
      note:
        loanAmntUSD > 0.6 * annualIncomeUSD
          ? "Large loan relative to income"
          : loanAmntUSD < 0.3 * annualIncomeUSD
          ? "Conservative amount"
          : "Moderate loan size",
      importance: 7.49,
    });
    riskFactors.push({
      label: "Home Ownership",
      positive: form.person_home_ownership === "OWN",
      note: form.person_home_ownership === "OWN" ? "Asset backing" : form.person_home_ownership === "RENT" ? "No asset backing" : "Partial asset backing",
      importance: 6.79,
    });
    riskFactors.push({
      label: "Loan Intent",
      positive: ["EDUCATION", "HOMEIMPROVEMENT"].includes(form.loan_intent),
      note: ["VENTURE", "DEBTCONSOLIDATION"].includes(form.loan_intent) ? "Riskier purpose" : ["EDUCATION", "HOMEIMPROVEMENT"].includes(form.loan_intent) ? "Productive purpose" : "Neutral purpose",
      importance: 6.31,
    });
    riskFactors.push({
      label: "Employment Length",
      positive: form.person_emp_length > 3,
      note: form.person_emp_length < 1 ? "Unstable employment" : form.person_emp_length > 3 ? "Stable employment" : "Building stability",
      importance: 5.53,
    });
    riskFactors.push({
      label: "Age",
      positive: form.person_age >= 25 && form.person_age <= 55,
      note: form.person_age < 25 ? "Young, limited history" : form.person_age >= 25 && form.person_age <= 55 ? "Prime years" : "Near retirement",
      importance: 4.74,
    });
    riskFactors.push({
      label: "Credit History Length",
      positive: form.cb_person_cred_hist_length > 5,
      note: form.cb_person_cred_hist_length < 2 ? "Short history" : form.cb_person_cred_hist_length > 5 ? "Established history" : "Moderate history",
      importance: 3.87,
    });
    riskFactors.push({
      label: "Prior Default on File",
      positive: form.cb_person_default_on_file === "N",
      note: form.cb_person_default_on_file === "Y" ? "Prior default" : "Clean record",
      importance: 1.47,
    });

    return {
      symbol,
      loanAmntUSD,
      annualIncomeUSD,
      monthlyIncomeUSD,
      emiDisplay,
      riskFactors,
      result,
      form,
      currency,
    };
  }, [data]);

  if (!data || !derived) {
    return <div className="flex min-h-screen items-center justify-center text-slate-500">Loading...</div>;
  }

  const { form, currency, result } = data;
  const isLowRisk = result.prediction === 0;

  function downloadPDF() {
    const doc = new jsPDF();
    let y = 18;
    const line = (text: string, size = 11, bold = false) => {
      doc.setFontSize(size);
      doc.setFont("helvetica", bold ? "bold" : "normal");
      doc.text(sanitizeForPDF(text), 14, y);
      y += size === 11 ? 7 : 9;
    };

    line("CreditGuard AI - Credit Risk Report", 16, true);
    y += 2;
    line(isLowRisk ? "LOW RISK APPLICANT" : "HIGH RISK APPLICANT", 13, true);
    line(`Repayment Probability: ${result.repayment_probability}%`);
    line(`Default Probability: ${result.default_probability}%`);
    y += 4;
    line("Financial Summary", 13, true);
    line(`Loan Amount: ${formatCurrencyPDF(form.loan_amnt, currency)}`);
    line(`Monthly Income: ${formatCurrencyPDF(form.monthly_income, currency)}`);
    line(`Annual Income: ${formatCurrencyPDF(form.monthly_income * 12, currency)}`);
    line(`Interest Rate: ${form.loan_int_rate}% p.a.`);
    line(`EMI Burden: ${(form.loan_percent_income * 100).toFixed(0)}%`);
    line(`Loan Grade: ${form.loan_grade}`);
    line(`Employment: ${form.person_emp_length} years`);
    line(`Credit History: ${form.cb_person_cred_hist_length} years`);
    y += 4;
    line("Feature Importance", 13, true);
    FEATURE_IMPORTANCES.forEach((f) => line(`${f.label}: ${f.importance.toFixed(2)}%`));

    y += 4;
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text(
      sanitizeForPDF(
        `For educational purposes only. Not financial advice.\nML Model: RandomForestClassifier (100 trees, trained on 32,581 records)\nCurrency: ${currency} converted to USD at 1 USD = ${EXCHANGE_RATES[currency]} ${currency}\nDataset: Credit Risk Dataset`
      ),
      14,
      282
    );

    doc.save("creditguard-ai-report.pdf");
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <Link to="/assessment" className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900">
            <ArrowLeft size={16} /> Start New Assessment
          </Link>
          <button
            onClick={downloadPDF}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            <Download size={15} /> Download PDF
          </button>
        </div>
        <div className="mx-auto max-w-3xl px-4 pb-4">
          <h1 className="text-2xl font-bold text-slate-900">Your Credit Risk Report</h1>
          <span className="mt-1 inline-block rounded-full border border-slate-200 px-2.5 py-0.5 text-xs text-slate-600">
            {currency}
          </span>
        </div>
      </div>

      <main className="mx-auto max-w-3xl space-y-8 px-4 py-8">
        {/* Verdict */}
        <section
          className={`rounded-2xl border p-6 text-center ${
            isLowRisk ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"
          }`}
        >
          <div className="text-4xl">{isLowRisk ? "✅" : "🔴"}</div>
          <h2 className={`mt-2 text-2xl font-bold ${isLowRisk ? "text-emerald-700" : "text-red-700"}`}>
            {isLowRisk ? "LOW RISK APPLICANT" : "HIGH RISK APPLICANT"}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {isLowRisk
              ? "Our Random Forest model predicts you are likely to repay"
              : "Our Random Forest model predicts elevated default risk"}
          </p>
        </section>

        {/* Visual Risk Analysis dashboard */}
        <VisualRiskDashboard
          defaultProbability={result.default_probability}
          riskFactors={derived.riskFactors}
          annualIncomeUsd={derived.annualIncomeUSD}
          loanPercentIncome={form.loan_percent_income}
          grade={form.loan_grade}
          defaultOnFile={form.cb_person_default_on_file}
          loanAmntUsd={derived.loanAmntUSD}
          empLength={form.person_emp_length}
          credHistLength={form.cb_person_cred_hist_length}
          currency={currency}
          monthlyIncomeUser={form.monthly_income}
          loanAmntUser={form.loan_amnt}
        />

        {/* Probabilities */}
        <section className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-sm text-slate-500">Repayment Probability</p>
            <p
              className={`mt-1 text-3xl font-bold ${
                result.repayment_probability > 60
                  ? "text-emerald-600"
                  : result.repayment_probability >= 40
                  ? "text-amber-600"
                  : "text-red-600"
              }`}
            >
              {result.repayment_probability}%
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <p className="text-sm text-slate-500">Default Probability</p>
            <p
              className={`mt-1 text-3xl font-bold ${
                result.default_probability < 30
                  ? "text-emerald-600"
                  : result.default_probability <= 50
                  ? "text-amber-600"
                  : "text-red-600"
              }`}
            >
              {result.default_probability}%
            </p>
          </div>
          <p className="col-span-2 text-center text-xs text-slate-400">
            Probabilities from RandomForestClassifier.predict_proba()
          </p>
        </section>

        {/* Loan grade */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-slate-700">Loan Grade</h3>
          <div className="grid grid-cols-7 gap-1">
            {GRADES.map((g) => (
              <div
                key={g}
                className={`rounded-lg border py-2 text-center text-xs font-medium ${
                  g === form.loan_grade
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                    : "border-slate-100 text-slate-400"
                }`}
              >
                {g}
              </div>
            ))}
          </div>
          <p className="mt-2 text-center text-sm text-slate-600">{GRADE_LABELS[form.loan_grade]}</p>
        </section>

        {/* Financial summary */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-700">Financial Summary</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-500">Loan Amount</p>
              <p className="font-semibold text-slate-900">{formatCurrency(form.loan_amnt, currency)}</p>
            </div>
            <div>
              <p className="text-slate-500">Monthly Income</p>
              <p className="font-semibold text-slate-900">{formatCurrency(form.monthly_income, currency)}</p>
            </div>
            <div>
              <p className="text-slate-500">Annual Income</p>
              <p className="font-semibold text-slate-900">{formatCurrency(form.monthly_income * 12, currency)}</p>
            </div>
            <div>
              <p className="text-slate-500">Interest Rate</p>
              <p className="font-semibold text-slate-900">{form.loan_int_rate.toFixed(1)}% p.a.</p>
            </div>
            <div>
              <p className="text-slate-500">EMI Burden</p>
              <p className="font-semibold text-slate-900">{(form.loan_percent_income * 100).toFixed(0)}%</p>
            </div>
            <div>
              <p className="text-slate-500">Estimated EMI</p>
              <p className="font-semibold text-slate-900">{derived.emiDisplay}</p>
            </div>
            <div>
              <p className="text-slate-500">Employment</p>
              <p className="font-semibold text-slate-900">{form.person_emp_length} years</p>
            </div>
            <div>
              <p className="text-slate-500">Credit History</p>
              <p className="font-semibold text-slate-900">{form.cb_person_cred_hist_length} years</p>
            </div>
          </div>
        </section>

        {/* Feature importance + risk factors */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-700">What drove this ML prediction?</h3>
          <div className="space-y-3">
            {derived.riskFactors.map((rf) => (
              <div key={rf.label} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-slate-800">{rf.label}</p>
                  <p className="text-xs text-slate-500">
                    {rf.note} · {rf.importance.toFixed(2)}% importance
                  </p>
                </div>
                <span className={`text-lg ${rf.positive ? "" : ""}`}>{rf.positive ? "✅" : "🔴"}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Feature importance chart */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-700">
            What the ML model weighted for your case
          </h3>
          <div className="space-y-3">
            {FEATURE_IMPORTANCES.map((f) => (
              <div key={f.key}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-slate-700">{f.label}</span>
                  <span className="text-slate-500">{f.importance.toFixed(2)}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-indigo-500"
                    style={{ width: `${(f.importance / maxImportance) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recommendation */}
        <section
          className={`rounded-2xl border p-6 ${
            isLowRisk ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"
          }`}
        >
          <h3 className="mb-2 text-sm font-bold text-slate-800">Recommendation</h3>
          {isLowRisk ? (
            <p className="text-sm text-slate-700">
              ✅ Your profile is strong.{" "}
              {currency === "INR"
                ? "SBI, HDFC, ICICI, Axis may approve. Check your CIBIL score (aim 700+)."
                : "Check your FICO score (aim 680+)."}{" "}
              Keep EMI below 40% of income. Avoid multiple simultaneous applications.
            </p>
          ) : (
            <p className="text-sm text-slate-700">
              🔴 Your profile shows elevated risk. Steps to improve: reduce loan amount, lower
              your EMI-to-income ratio below 40%, clear existing debts first, and build 3+ years
              of stable employment.{" "}
              {currency === "INR"
                ? "Improve your CIBIL score (target 750+)."
                : "Improve your FICO score (target 680+)."}
            </p>
          )}
        </section>

        <div className="text-center text-xs text-slate-400">
          <p>For educational purposes only. Not financial advice.</p>
          <p className="mt-1">Based on 32,581 real loan records</p>
        </div>
      </main>
    </div>
  );
}
