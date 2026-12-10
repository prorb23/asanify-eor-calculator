import { describe, expect, it } from 'vitest';
import { COUNTRY_CONFIGS, COUNTRY_LIST } from '../../data/countryRules';
import { calculateEorBreakdown, formatMoney } from '../eorCalculator';

describe('eorCalculator', () => {
  it('computes valid non-negative breakdowns for all 4 countries', () => {
    for (const country of COUNTRY_LIST) {
      const res = calculateEorBreakdown(country, country.defaultAnnualGrossLocal);
      expect(res.monthlyGrossLocal).toBeGreaterThan(0);
      expect(res.totalEmployerTaxMonthlyLocal).toBeGreaterThan(0);
      expect(res.netTakeHomeMonthlyLocal).toBeGreaterThan(0);
      expect(res.netTakeHomeMonthlyLocal).toBeLessThan(res.monthlyGrossLocal);
      expect(res.totalEmployerMonthlyLocal).toBeGreaterThan(res.monthlyGrossLocal);
      expect(res.annualEntitySavingsUsd).toBeGreaterThan(0);
    }
  });

  it('caps Singapore Employer CPF at the S$6,800 monthly Ordinary Wage ceiling', () => {
    const sg = COUNTRY_CONFIGS.SG;
    const highEarner = calculateEorBreakdown(sg, 240000); // S$20,000/mo
    const cpfLine = highEarner.employerTaxes.find((t) => t.id === 'sg-cpf-er');
    expect(cpfLine?.monthlyAmountLocal).toBe(1156); // 17% of 6800 = 1156
  });

  it('applies Section 87A zero-tax rebate for India <= ₹7.75L gross (after ₹75k std deduction)', () => {
    const ind = COUNTRY_CONFIGS.IN;
    const res = calculateEorBreakdown(ind, 750000);
    const tdsLine = res.employeeDeductions.find((d) => d.id === 'in-tds');
    expect(tdsLine?.monthlyAmountLocal).toBe(0);
  });

  it('formats local currency and USD cleanly', () => {
    expect(formatMoney(100000, 'INR', 84.5, false)).toContain('₹');
    expect(formatMoney(84500, 'INR', 84.5, true)).toBe('$1,000');
  });
});
