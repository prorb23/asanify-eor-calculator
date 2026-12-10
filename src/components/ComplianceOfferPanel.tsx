import React, { useState } from 'react';
import { FileCheck2, Copy, Check, Shield } from 'lucide-react';
import type { EorCalculationResult } from '../engine/types';
import { buildOfferBriefMarkdown } from '../engine/complianceChecklist';

interface ComplianceOfferPanelProps {
  result: EorCalculationResult;
  roleTitle: string;
  showInUsd: boolean;
}

export const ComplianceOfferPanel: React.FC<ComplianceOfferPanelProps> = ({
  result,
  roleTitle,
  showInUsd,
}) => {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const { country } = result;

  const isChecked = (id: string) => checkedIds[id] ?? true;

  const toggleClause = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !(prev[id] ?? true) }));
  };

  const completedCount = country.clauses.filter((c) => isChecked(c.id)).length;

  const handleCopyBrief = () => {
    const md = buildOfferBriefMarkdown(result, roleTitle, showInUsd);
    navigator.clipboard?.writeText(md).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="glass-card rounded-2xl border border-white/[0.08] p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileCheck2 className="h-4 w-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">
            Offer-Letter &amp; Statutory Readiness
          </h2>
        </div>
        <span className="rounded-full bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-0.5 text-[11px] font-mono tabular-nums text-emerald-300">
          {completedCount}/{country.clauses.length} Ready
        </span>
      </div>

      <div className="rounded-xl bg-[#070B14]/75 border border-white/[0.06] p-3 text-xs text-slate-300 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5 text-indigo-400" />
          Notice Rule: <strong className="text-white">{country.noticePeriodLabel}</strong>
        </span>
      </div>

      <div className="space-y-2.5">
        {country.clauses.map((clause) => {
          const active = isChecked(clause.id);
          return (
            <button
              key={clause.id}
              type="button"
              onClick={() => toggleClause(clause.id)}
              className={`w-full text-left rounded-xl border p-3 transition-all ${
                active
                  ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                  : 'border-white/[0.06] bg-white/[0.02] opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 h-4 w-4 rounded flex items-center justify-center border text-[10px] ${
                      active
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-bold'
                        : 'border-slate-600 bg-slate-900'
                    }`}
                  >
                    {active ? '✓' : ''}
                  </span>
                  <div>
                    <div className="text-xs font-medium text-white">{clause.title}</div>
                    <p className="mt-0.5 text-[11px] text-slate-400 leading-relaxed">
                      {clause.summary}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded bg-white/[0.05] px-1.5 py-0.5 text-[10px] font-mono text-slate-300">
                  {clause.slaDays}d SLA
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleCopyBrief}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-emerald-300" />
            Offer &amp; Compliance Brief Copied
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            Copy Offer &amp; Compliance Brief (Markdown)
          </>
        )}
      </button>
    </section>
  );
};
