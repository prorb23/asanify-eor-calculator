import React from 'react';
import { Globe, ArrowLeftRight } from 'lucide-react';
import type { CountryCode, CountryConfig } from '../engine/types';

interface AtlasHeaderProps {
  countries: CountryConfig[];
  selectedCode: CountryCode;
  onSelectCountry: (code: CountryCode) => void;
  showInUsd: boolean;
  onToggleUsd: () => void;
}

export const AtlasHeader: React.FC<AtlasHeaderProps> = ({
  countries,
  selectedCode,
  onSelectCountry,
  showInUsd,
  onToggleUsd,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#070B14]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-emerald-400 p-[1px] shadow-lg shadow-indigo-500/20">
            <div className="h-full w-full rounded-[11px] bg-[#0B1120] flex items-center justify-center">
              <Globe className="h-5 w-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-semibold tracking-tight text-white">
                Asanify Atlas
              </h1>
              <span className="inline-flex items-center rounded-full bg-indigo-500/15 border border-indigo-400/25 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
                Global EOR Studio
              </span>
              <span className="hidden sm:inline-flex items-center rounded-full bg-white/[0.04] border border-white/[0.08] px-2.5 py-0.5 text-[11px] text-slate-400">
                Built for Asanify
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Instant Employer-of-Record Cost, Statutory Tax &amp; Compliance Comparator
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-xl bg-white/[0.03] border border-white/[0.08] p-1">
            {countries.map((c) => {
              const active = c.code === selectedCode;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => onSelectCountry(c.code)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-600/25'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <span>{c.flag}</span>
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onToggleUsd}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-all ${
              showInUsd
                ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                : 'border-white/[0.1] bg-white/[0.03] text-slate-300 hover:bg-white/[0.07]'
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            {showInUsd ? 'Showing: USD ($)' : 'Local Currency'}
          </button>
        </div>
      </div>
    </header>
  );
};
