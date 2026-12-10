import React from 'react';
import { BarChart3 } from 'lucide-react';
import type { CountryCode } from '../engine/types';
import { COUNTRY_LIST } from '../data/countryRules';
import { calculateEorBreakdown } from '../engine/eorCalculator';

interface CountryComparisonStripProps {
  selectedCode: CountryCode;
  onSelectCountry: (code: CountryCode) => void;
}

export const CountryComparisonStrip: React.FC<CountryComparisonStripProps> = ({
  selectedCode,
  onSelectCountry,
}) => {
  const benchmarks = COUNTRY_LIST.map((c) =>
    calculateEorBreakdown(c, c.defaultAnnualGrossLocal)
  );
  const maxUsd = Math.max(...benchmarks.map((b) => b.totalEmployerMonthlyUsd));

  return (
    <section className="glass-card rounded-2xl border border-white/[0.08] p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">
            Global Tech-Role Cost Benchmark (Normalized to USD/mo)
          </h2>
        </div>
        <span className="text-[11px] text-slate-400">
          Click any country card to inspect its statutory breakdown
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {benchmarks.map((b) => {
          const active = b.country.code === selectedCode;
          const barPct = Math.round((b.totalEmployerMonthlyUsd / maxUsd) * 100);

          return (
            <button
              key={b.country.code}
              type="button"
              onClick={() => onSelectCountry(b.country.code)}
              className={`text-left rounded-xl border p-3.5 transition-all ${
                active
                  ? 'border-indigo-400/50 bg-indigo-500/10 shadow-md shadow-indigo-500/10'
                  : 'border-white/[0.06] bg-white/[0.02] hover:border-white/[0.15]'
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-white">
                  {b.country.flag} {b.country.name}
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  +{b.employerBurdenPct}% tax
                </span>
              </div>

              <div className="mt-2 text-lg font-bold font-mono tabular-nums text-white">
                ${Math.round(b.totalEmployerMonthlyUsd).toLocaleString()}
                <span className="text-xs font-normal text-slate-400">/mo</span>
              </div>

              <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400"
                  style={{ width: `${barPct}%` }}
                />
              </div>

              <div className="mt-1.5 text-[11px] text-slate-400 tabular-nums">
                EOR Fee: ${b.country.eorMonthlyFeeUsd}/mo · {b.country.onboardingSlaDays}d SLA
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
