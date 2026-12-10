import React from 'react';
import { PieChart } from 'lucide-react';
import type { EorCalculationResult } from '../engine/types';
import { formatMoney } from '../engine/eorCalculator';

interface CostBreakdownVisualProps {
  result: EorCalculationResult;
  showInUsd: boolean;
}

export const CostBreakdownVisual: React.FC<CostBreakdownVisualProps> = ({
  result,
  showInUsd,
}) => {
  const { country } = result;
  const fmt = (v: number) =>
    formatMoney(v, country.currency, country.fxPerUsd, showInUsd);

  const total = Math.max(1, result.totalEmployerMonthlyLocal);
  const netShare = (result.netTakeHomeMonthlyLocal / total) * 100;
  const eeTaxShare = (result.totalEmployeeDeductionMonthlyLocal / total) * 100;
  const erTaxShare = (result.totalEmployerTaxMonthlyLocal / total) * 100;
  const eorShare = (result.eorFeeMonthlyLocal / total) * 100;

  const segments = [
    { label: 'Employee Net Pay', pct: netShare, color: '#34d399', amount: result.netTakeHomeMonthlyLocal },
    { label: 'Employee Taxes & PF/NI', pct: eeTaxShare, color: '#38bdf8', amount: result.totalEmployeeDeductionMonthlyLocal },
    { label: 'Employer Statutory', pct: erTaxShare, color: '#818cf8', amount: result.totalEmployerTaxMonthlyLocal },
    { label: 'Asanify EOR Fee', pct: eorShare, color: '#f59e0b', amount: result.eorFeeMonthlyLocal },
  ];

  // SVG Donut ring geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let cumulativePct = 0;

  return (
    <section className="glass-card rounded-2xl border border-white/[0.08] p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PieChart className="h-4 w-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">
            Monthly Cost &amp; Statutory Anatomy
          </h2>
        </div>
        <span className="text-[11px] font-mono tabular-nums text-slate-400">
          Annualized: {fmt(result.totalEmployerAnnualLocal)}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
        <div className="sm:col-span-5 flex justify-center">
          <div className="relative h-40 w-40">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke="#1e293b"
                strokeWidth="16"
              />
              {segments.map((seg) => {
                const dashLength = (seg.pct / 100) * circumference;
                const dashOffset = -((cumulativePct / 100) * circumference);
                cumulativePct += seg.pct;
                return (
                  <circle
                    key={seg.label}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                    strokeDashoffset={dashOffset}
                    strokeLinecap="butt"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] uppercase tracking-wider text-slate-400">
                Total / Mo
              </span>
              <span className="text-sm font-bold font-mono tabular-nums text-white">
                {fmt(result.totalEmployerMonthlyLocal)}
              </span>
            </div>
          </div>
        </div>

        <div className="sm:col-span-7 space-y-2.5">
          {segments.map((seg) => (
            <div
              key={seg.label}
              className="flex items-center justify-between text-xs rounded-lg bg-white/[0.02] border border-white/[0.05] px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="text-slate-300">{seg.label}</span>
              </div>
              <div className="font-mono tabular-nums text-right">
                <span className="text-white font-medium">{fmt(seg.amount)}</span>
                <span className="ml-2 text-slate-500">({seg.pct.toFixed(1)}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/[0.07]">
        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300 mb-2">
            Employer Statutory Contributions
          </h3>
          <div className="space-y-2">
            {result.employerTaxes.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-[#070B14]/70 border border-white/[0.06] px-3 py-2 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-medium text-slate-200">{item.label}</div>
                  <div className="text-[11px] text-slate-500">{item.rateLabel}</div>
                </div>
                <div className="font-mono tabular-nums text-xs font-semibold text-indigo-300">
                  {fmt(item.monthlyAmountLocal)}/mo
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-sky-300 mb-2">
            Employee Withholdings &amp; Deductions
          </h3>
          <div className="space-y-2">
            {result.employeeDeductions.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-[#070B14]/70 border border-white/[0.06] px-3 py-2 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-medium text-slate-200">{item.label}</div>
                  <div className="text-[11px] text-slate-500">{item.rateLabel}</div>
                </div>
                <div className="font-mono tabular-nums text-xs font-semibold text-sky-300">
                  {fmt(item.monthlyAmountLocal)}/mo
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
