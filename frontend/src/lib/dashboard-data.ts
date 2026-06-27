export const AVG_INCOME_ANNUAL_USD = 66074;
export const AVG_LOAN_AMNT_USD = 9589;
export const AVG_LOAN_PERCENT_INCOME = 0.17;
export const AVG_INT_RATE = 11.01;
export const AVG_EMP_LENGTH = 4.79;
export const AVG_CRED_HIST_LENGTH = 5.8;

export interface RadarAxis {
  axis: string;
  score: number;
  fullMark: 10;
}

function scoreIncomeStrength(annualUsd: number): number {
  if (annualUsd < 30000) return 2;
  if (annualUsd <= 60000) return 5;
  if (annualUsd <= 100000) return 8;
  return 10;
}

function scoreRepaymentAbility(loanPercentIncome: number): number {
  if (loanPercentIncome > 0.6) return 1;
  if (loanPercentIncome > 0.4) return 4;
  if (loanPercentIncome > 0.2) return 7;
  return 10;
}

function scoreCreditQuality(grade: string, defaultOnFile: string): number {
  if (grade === "G" && defaultOnFile === "Y") return 1;
  if (grade === "E" || grade === "F") return 3;
  if (grade === "C" || grade === "D") return 6;
  if (["A", "B"].includes(grade) && defaultOnFile === "N") return 10;
  return ["A", "B"].includes(grade) ? 8 : 5;
}

function scoreLoanSafety(loanAmntUsd: number, annualIncomeUsd: number): number {
  const ratio = annualIncomeUsd > 0 ? loanAmntUsd / annualIncomeUsd : 1;
  if (ratio > 0.8) return 2;
  if (ratio > 0.5) return 5;
  if (ratio > 0.2) return 8;
  return 10;
}

function scoreEmploymentStability(empLength: number): number {
  if (empLength < 1) return 2;
  if (empLength <= 3) return 5;
  if (empLength <= 7) return 8;
  return 10;
}

function scoreCreditExperience(credHistLength: number): number {
  if (credHistLength < 2) return 2;
  if (credHistLength <= 5) return 5;
  if (credHistLength <= 10) return 8;
  return 10;
}

export function buildRadarData(input: {
  annualIncomeUsd: number;
  loanPercentIncome: number;
  grade: string;
  defaultOnFile: string;
  loanAmntUsd: number;
  empLength: number;
  credHistLength: number;
}): RadarAxis[] {
  return [
    { axis: "Income Strength", score: scoreIncomeStrength(input.annualIncomeUsd), fullMark: 10 },
    { axis: "Repayment Ability", score: scoreRepaymentAbility(input.loanPercentIncome), fullMark: 10 },
    { axis: "Credit Quality", score: scoreCreditQuality(input.grade, input.defaultOnFile), fullMark: 10 },
    { axis: "Loan Safety", score: scoreLoanSafety(input.loanAmntUsd, input.annualIncomeUsd), fullMark: 10 },
    { axis: "Employment Stability", score: scoreEmploymentStability(input.empLength), fullMark: 10 },
    { axis: "Credit Experience", score: scoreCreditExperience(input.credHistLength), fullMark: 10 },
  ];
}
