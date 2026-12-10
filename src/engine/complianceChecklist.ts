import type { EorCalculationResult } from './types';
import { formatMoney } from './eorCalculator';

/**
 * Generates a clean, ready-to-share Markdown offer & compliance brief
 * for founders and HR leads.
 */
export function buildOfferBriefMarkdown(
  result: EorCalculationResult,
  roleTitle: string,
  showInUsd: boolean
): string {
  const { country } = result;
  const fmt = (val: number) =>
    formatMoney(val, country.currency, country.fxPerUsd, showInUsd);

  const taxLines = result.employerTaxes
    .map((t) => `- **${t.label}** (${t.rateLabel}): ${fmt(t.monthlyAmountLocal)}/mo`)
    .join('\n');

  const checklistLines = country.clauses
    .map((c) => `- [x] **${c.title}** (${c.category} · SLA ${c.slaDays}d)`)
    .join('\n');

  return `# Asanify EOR Offer & Compliance Brief — ${country.name}

- **Role:** ${roleTitle || 'Senior Software Engineer'}
- **Country:** ${country.flag} ${country.name} (${country.currency})
- **Annual Gross Salary:** ${fmt(result.annualGrossLocal)} (${fmt(result.monthlyGrossLocal)}/mo)
- **Net Employee Take-Home:** ${fmt(result.netTakeHomeMonthlyLocal)}/mo (${result.takeHomePct}%)
- **Total Monthly Employer Cost (incl. Asanify EOR):** ${fmt(result.totalEmployerMonthlyLocal)}/mo
- **Onboarding SLA:** ${country.onboardingSlaDays} business days

## Employer Statutory Breakdown
${taxLines}
- **Asanify EOR Platform Fee:** ${fmt(result.eorFeeMonthlyLocal)}/mo ($${country.eorMonthlyFeeUsd}/mo)

## Mandatory Compliance Checklist
${checklistLines}
`;
}
