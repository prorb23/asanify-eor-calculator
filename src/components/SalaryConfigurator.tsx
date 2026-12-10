import React from 'react';
import { Briefcase, Sparkles, Clock } from 'lucide-react';
import type { EorCalculationResult } from '../engine/types';
import { formatMoney } from '../engine/eorCalculator';

interface SalaryConfiguratorProps {
  result: EorCalculationResult;
  roleTitle: string;
  onRoleTitleChange: (val: string) => void;
  annualGrossLocal: number;
  onGrossChange: (val: number) => void;
  showInUsd: boolean;
}

export const SalaryConfigurator: React.FC<SalaryConfiguratorProps> = ({
  result,
  roleTitle,
  onRoleTitleChange,
  annualGrossLocal,
  onGrossChange,
  showInUsd,
}) => {
  const { country } = result;
  const fmt = (v: number) =>
    formatMoney(v, country.currency, country.fxPerUsd, showInUsd);

  return (
    <section className="glass-card rounded-2xl border border-white/[0.08] p-5 sm:p-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1">
              <label
                htmlFor="role-input"
                className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1.5"
              >
                Role / Hire Title
              </label>
              <div className="relative">
                <Briefcase className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="role-input"
                  type="text"
                  value={roleTitle}
                  onChange={(e) => onRoleTitleChange(e.target.value)}
                  placeholder="e.g. Senior Full-Stack Engineer"
                  className="w-full rounded-xl border border-white/[0.1] bg-[#070B14]/80 pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-400 transition-colors"
                />
              </div>
            </div>

            <div className="sm:w-52">
              <label
                htmlFor="gross-input"
                className="block text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-1.5"
              >
                Annual Gross ({country.currency})
              </label>
              <input
                id="gross-input"
                type="number"
                min={country.minAnnualGrossLocal}
                max={country.maxAnnualGrossLocal}
                step={country.stepLocal}
                value={annualGrossLocal}
                onChange={(e) => onGrossChange(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#070B14]/80 px-3 py-2.5 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-indigo-400 transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-400">
                Adjust {country.flag} {country.name} Gross Compensation
              </span>
              <span className="font-mono tabular-nums text-indigo-300 font-medium">
                {fmt(annualGrossLocal)} / yr
              </span>
            </div>
            <input
              type="range"
              min={country.minAnnualGrossLocal}
              max={country.maxAnnualGrossLocal}
              step={country.stepLocal}
              value={annualGrossLocal}
              onChange={(e) => onGrossChange(Number(e.target.value))}
              aria-label="Annual gross salary slider"
              className="w-full h-2 rounded-lg bg-slate-800/90 appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500">
              <span>{fmt(country.minAnnualGrossLocal)}</span>
              <span>{country.statutorySummary}</span>
              <span>{fmt(country.maxAnnualGrossLocal)}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/10 to-violet-500/5 p-4">
            <span className="text-[11px] font-medium text-indigo-300">
              Total Employer Cost
            </span>
            <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-white">
              {fmt(result.totalEmployerMonthlyLocal)}
              <span className="text-xs font-normal text-slate-400">/mo</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
              +{result.employerBurdenPct}% statutory · ${country.eorMonthlyFeeUsd}/mo EOR
            </p>
          </div>

          <div className="rounded-xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-emerald-300">
                Net Take-Home
              </span>
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            </div>
            <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-white">
              {fmt(result.netTakeHomeMonthlyLocal)}
              <span className="text-xs font-normal text-slate-400">/mo</span>
            </div>
            <p className="mt-1 text-[11px] text-emerald-300/90 tabular-nums">
              {result.takeHomePct}% of gross · {country.onboardingSlaDays}-day launch
            </p>
          </div>

          <div className="col-span-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-2.5 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <Clock className="h-3.5 w-3.5 text-indigo-400" />
              Est. Savings vs. Local Subsidiary
            </span>
            <span className="font-mono tabular-nums font-semibold text-emerald-400">
              ${result.annualEntitySavingsUsd.toLocaleString()}/yr saved
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
