import type { LoanFormData, PredictResponse } from "./ml-data";
import type { CurrencyCode } from "./currency";

const KEY = "cg_assessment_result";

export interface StoredAssessment {
  form: LoanFormData;
  currency: CurrencyCode;
  result: PredictResponse;
}

export function saveAssessment(data: StoredAssessment) {
  window.sessionStorage.setItem(KEY, JSON.stringify(data));
}

export function loadAssessment(): StoredAssessment | null {
  const raw = window.sessionStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredAssessment;
  } catch {
    return null;
  }
}
