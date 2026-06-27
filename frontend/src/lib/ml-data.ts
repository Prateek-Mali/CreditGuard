export interface FeatureImportance {
  key: string;
  label: string;
  importance: number;
}

export const FEATURE_IMPORTANCES: FeatureImportance[] = [
  { key: "loan_percent_income", label: "Loan % of Income", importance: 21.66 },
  { key: "person_income", label: "Annual Income", importance: 15.82 },
  { key: "loan_int_rate", label: "Interest Rate", importance: 14.95 },
  { key: "loan_grade", label: "Loan Grade", importance: 11.38 },
  { key: "loan_amnt", label: "Loan Amount", importance: 7.49 },
  { key: "person_home_ownership", label: "Home Ownership", importance: 6.79 },
  { key: "loan_intent", label: "Loan Intent", importance: 6.31 },
  { key: "person_emp_length", label: "Employment Length", importance: 5.53 },
  { key: "person_age", label: "Age", importance: 4.74 },
  { key: "cb_person_cred_hist_length", label: "Credit History Length", importance: 3.87 },
  { key: "cb_person_default_on_file", label: "Prior Default on File", importance: 1.47 },
];

export const LOAN_INTENT_OPTIONS = [
  { value: "PERSONAL", label: "🧾 Personal Use / Family Needs" },
  { value: "EDUCATION", label: "🎓 Education / Course Fees / Studies" },
  { value: "MEDICAL", label: "🏥 Medical Emergency / Treatment" },
  { value: "VENTURE", label: "💼 Business / Startup / Investment" },
  { value: "HOMEIMPROVEMENT", label: "🏠 Home Renovation / Repair" },
  { value: "DEBTCONSOLIDATION", label: "🔄 Paying Off Existing Loans" },
] as const;

export const LOAN_GRADE_OPTIONS = [
  { value: "A", label: "A ⭐ Excellent" },
  { value: "B", label: "B 🟢 Very Good" },
  { value: "C", label: "C 🟡 Good" },
  { value: "D", label: "D 🟠 Fair" },
  { value: "E", label: "E 🔴 Poor" },
  { value: "F", label: "F 🔴 Very Poor" },
  { value: "G", label: "G ⚫ Critical" },
] as const;

export const LOAN_PERCENT_INCOME_OPTIONS = [
  { value: 0.1, label: "Up to 10% ✅ Very Safe" },
  { value: 0.2, label: "10%–20% ✅ Safe" },
  { value: 0.3, label: "20%–30% ✅ Recommended Zone" },
  { value: 0.4, label: "30%–40% ✅ Acceptable" },
  { value: 0.5, label: "40%–50% ⚠️ At Limit" },
  { value: 0.6, label: "50%–60% 🔴 Risky" },
  { value: 0.75, label: "Above 60% 🔴 Danger Zone" },
] as const;

export const HOME_OWNERSHIP_OPTIONS = [
  { value: "RENT", label: "🏘️ I live in a rented house/flat" },
  { value: "OWN", label: "🏡 I own my home (no loan)" },
  { value: "MORTGAGE", label: "🏦 I have an active home loan" },
  { value: "OTHER", label: "🤝 Other (family home, company housing, etc.)" },
] as const;

export interface LoanFormData {
  person_age: number;
  monthly_income: number;
  person_home_ownership: string;
  person_emp_length: number;
  loan_intent: string;
  loan_grade: string;
  loan_amnt: number;
  loan_int_rate: number;
  loan_percent_income: number;
  cb_person_default_on_file: string;
  cb_person_cred_hist_length: number;
}

export interface PredictResponse {
  prediction: number;
  repayment_probability: number;
  default_probability: number;
}
