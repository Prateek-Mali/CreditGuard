import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  AVG_INCOME_ANNUAL_USD,
  AVG_LOAN_AMNT_USD,
  AVG_LOAN_PERCENT_INCOME,
  buildRadarData,
} from "@/lib/dashboard-data";
import { fromUSD, formatCurrency, type CurrencyCode } from "@/lib/currency";

const GREEN = "#10b981";
const YELLOW = "#f59e0b";
const RED = "#ef4444";

function riskZoneColor(score: number) {
  if (score <= 30) return GREEN;
  if (score <= 60) return YELLOW;
  return RED;
}

function riskZoneLabel(score: number) {
  if (score <= 30) return "Low Risk";
  if (score <= 60) return "Medium Risk";
  return "High Risk";
}

interface RiskFactorInput {
  label: string;
  positive: boolean;
  importance: number;
}

interface DashboardProps {
  defaultProbability: number;
  riskFactors: RiskFactorInput[];
  annualIncomeUsd: number;
  loanPercentIncome: number;
  grade: string;
  defaultOnFile: string;
  loanAmntUsd: number;
  empLength: number;
  credHistLength: number;
  currency: CurrencyCode;
  monthlyIncomeUser: number;
  loanAmntUser: number;
}

function GaugeChart({ score }: { score: number }) {
  const clamped = Math.min(100, Math.max(0, score));
  const data = [
    { name: "Low", value: 30, color: GREEN },
    { name: "Medium", value: 30, color: YELLOW },
    { name: "High", value: 40, color: RED },
  ];
  const needleDeg = -90 + (clamped / 100) * 180;

  return (
    <div className="flex flex-col items-center animate-in fade-in duration-700">
      <div className="relative h-[150px] w-full max-w-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              startAngle={180}
              endAngle={0}
              innerRadius="60%"
              outerRadius="100%"
              cx="50%"
              cy="100%"
              dataKey="value"
              stroke="none"
              isAnimationActive
              animationDuration={900}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div
          className="pointer-events-none absolute bottom-0 left-1/2 h-[55%] w-0.5 origin-bottom rounded-full bg-slate-800 transition-transform duration-700"
          style={{ transform: `translateX(-50%) rotate(${needleDeg}deg)` }}
        />
        <div className="pointer-events-none absolute bottom-[-4px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-slate-800" />
      </div>
      <p className="mt-1 text-sm font-semibold" style={{ color: riskZoneColor(clamped) }}>
        {riskZoneLabel(clamped)}
      </p>
      <p className="text-sm text-slate-600">Overall Risk Score: {Math.round(clamped)} / 100</p>
    </div>
  );
}

function ProsConsChart({ riskFactors }: { riskFactors: RiskFactorInput[] }) {
  const data = riskFactors
    .map((rf) => ({
      label: rf.label,
      value: rf.positive ? rf.importance : -rf.importance,
      positive: rf.positive,
    }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));

  return (
    <div className="animate-in fade-in duration-700">
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 10, top: 5, bottom: 5 }}>
          <XAxis type="number" domain={[-22, 22]} tick={{ fontSize: 10 }} />
          <YAxis
            type="category"
            dataKey="label"
            width={120}
            tick={{ fontSize: 10 }}
          />
          <Tooltip
            formatter={(value: unknown) => {
              const v = typeof value === "number" ? value : 0;
              return [`${Math.abs(v).toFixed(2)}% importance`, v > 0 ? "Pro" : "Con"];
            }}
          />
          <Bar dataKey="value" isAnimationActive animationDuration={900} radius={3}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.positive ? GREEN : RED} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function RiskRadarChart({
  annualIncomeUsd,
  loanPercentIncome,
  grade,
  defaultOnFile,
  loanAmntUsd,
  empLength,
  credHistLength,
}: Pick<
  DashboardProps,
  | "annualIncomeUsd"
  | "loanPercentIncome"
  | "grade"
  | "defaultOnFile"
  | "loanAmntUsd"
  | "empLength"
  | "credHistLength"
>) {
  const data = buildRadarData({
    annualIncomeUsd,
    loanPercentIncome,
    grade,
    defaultOnFile,
    loanAmntUsd,
    empLength,
    credHistLength,
  });
  const avg = data.reduce((s, d) => s + d.score, 0) / data.length;
  const color = avg >= 5.5 ? GREEN : RED;

  return (
    <div className="animate-in fade-in duration-700">
      <ResponsiveContainer width="100%" height={320}>
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="axis" tick={{ fontSize: 10 }} />
          <PolarRadiusAxis domain={[0, 10]} tick={{ fontSize: 9 }} />
          <Radar
            dataKey="score"
            stroke={color}
            fill={color}
            fillOpacity={0.4}
            isAnimationActive
            animationDuration={900}
          />
          <Tooltip />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ComparisonBar({
  label,
  youValue,
  avgValue,
  youDisplay,
  avgDisplay,
  betterIsLower,
}: {
  label: string;
  youValue: number;
  avgValue: number;
  youDisplay: string;
  avgDisplay: string;
  betterIsLower: boolean;
}) {
  const isBetter = betterIsLower ? youValue <= avgValue : youValue >= avgValue;
  const color = isBetter ? GREEN : RED;
  const max = Math.max(youValue, avgValue, 1) * 1.15;
  const youPct = Math.min(100, (youValue / max) * 100);
  const avgPct = Math.min(100, (avgValue / max) * 100);

  return (
    <div className="mb-5 last:mb-0">
      <p className="mb-1 text-xs font-medium text-slate-700">{label}</p>
      <div className="mb-1 flex justify-between text-xs text-slate-500">
        <span>
          You: <span className="font-semibold" style={{ color }}>{youDisplay}</span>
        </span>
        <span>Average: {avgDisplay}</span>
      </div>
      <div className="relative h-3 w-full rounded-full bg-slate-100">
        <div
          className="absolute top-0 h-3 rounded-full transition-all duration-700"
          style={{ width: `${youPct}%`, backgroundColor: color }}
        />
        <div
          className="absolute top-0 h-3 w-0.5 bg-slate-500"
          style={{ left: `${avgPct}%` }}
        />
      </div>
    </div>
  );
}

export default function VisualRiskDashboard(props: DashboardProps) {
  const {
    defaultProbability,
    riskFactors,
    annualIncomeUsd,
    loanPercentIncome,
    grade,
    defaultOnFile,
    loanAmntUsd,
    empLength,
    credHistLength,
    currency,
    monthlyIncomeUser,
    loanAmntUser,
  } = props;

  const avgMonthlyIncomeUser = fromUSD(AVG_INCOME_ANNUAL_USD / 12, currency);
  const avgLoanAmntUser = fromUSD(AVG_LOAN_AMNT_USD, currency);

  return (
    <section>
      <div className="mb-4 text-center">
        <h2 className="text-xl font-bold text-slate-900">📊 Visual Risk Analysis</h2>
        <p className="text-xs text-slate-500">
          Powered by RandomForest ML Model (100 trees, trained on 32,581 records)
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Risk Speedometer</h3>
          <GaugeChart score={defaultProbability} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-2 text-sm font-semibold text-slate-700">
            What helped vs what hurt your application
          </h3>
          <ProsConsChart riskFactors={riskFactors} />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-2 text-sm font-semibold text-slate-700">
            Your Risk Profile — 6 Dimensions
          </h3>
          <RiskRadarChart
            annualIncomeUsd={annualIncomeUsd}
            loanPercentIncome={loanPercentIncome}
            grade={grade}
            defaultOnFile={defaultOnFile}
            loanAmntUsd={loanAmntUsd}
            empLength={empLength}
            credHistLength={credHistLength}
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-slate-700">
            How you compare to 32,581 other applicants
          </h3>
          <ComparisonBar
            label="EMI Burden"
            youValue={loanPercentIncome * 100}
            avgValue={AVG_LOAN_PERCENT_INCOME * 100}
            youDisplay={`${(loanPercentIncome * 100).toFixed(0)}%`}
            avgDisplay={`${(AVG_LOAN_PERCENT_INCOME * 100).toFixed(0)}%`}
            betterIsLower
          />
          <ComparisonBar
            label="Monthly Income"
            youValue={monthlyIncomeUser}
            avgValue={avgMonthlyIncomeUser}
            youDisplay={formatCurrency(monthlyIncomeUser, currency)}
            avgDisplay={formatCurrency(avgMonthlyIncomeUser, currency)}
            betterIsLower={false}
          />
          <ComparisonBar
            label="Loan Amount"
            youValue={loanAmntUser}
            avgValue={avgLoanAmntUser}
            youDisplay={formatCurrency(loanAmntUser, currency)}
            avgDisplay={formatCurrency(avgLoanAmntUser, currency)}
            betterIsLower
          />
        </div>
      </div>
    </section>
  );
}
