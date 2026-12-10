export type CountryCode = 'IN' | 'US' | 'GB' | 'SG';

export type CurrencyCode = 'INR' | 'USD' | 'GBP' | 'SGD';

export interface StatutoryLineItem {
  id: string;
  label: string;
  rateLabel: string;
  monthlyAmountLocal: number;
  annualAmountLocal: number;
  side: 'employer' | 'employee';
  note: string;
}

export interface ComplianceClause {
  id: string;
  title: string;
  category: 'Contract' | 'Payroll' | 'Tax & Filings' | 'Benefits';
  mandatory: boolean;
  summary: string;
  slaDays: number;
}

export interface CountryConfig {
  code: CountryCode;
  name: string;
  flag: string;
  currency: CurrencyCode;
  currencySymbol: string;
  /** Approximate local currency units per 1 USD */
  fxPerUsd: number;
  defaultAnnualGrossLocal: number;
  minAnnualGrossLocal: number;
  maxAnnualGrossLocal: number;
  stepLocal: number;
  /** Asanify EOR flat monthly platform fee in USD */
  eorMonthlyFeeUsd: number;
  /** Estimated monthly overhead of running a local subsidiary per employee in USD */
  localEntityMonthlyOverheadUsd: number;
  noticePeriodLabel: string;
  onboardingSlaDays: number;
  statutorySummary: string;
  clauses: ComplianceClause[];
}

export interface EorCalculationResult {
  country: CountryConfig;
  annualGrossLocal: number;
  monthlyGrossLocal: number;
  employerTaxes: StatutoryLineItem[];
  employeeDeductions: StatutoryLineItem[];
  totalEmployerTaxMonthlyLocal: number;
  totalEmployeeDeductionMonthlyLocal: number;
  netTakeHomeMonthlyLocal: number;
  eorFeeMonthlyLocal: number;
  totalEmployerMonthlyLocal: number;
  totalEmployerAnnualLocal: number;
  totalEmployerMonthlyUsd: number;
  totalEmployerAnnualUsd: number;
  employerBurdenPct: number;
  takeHomePct: number;
  /** Annual savings vs setting up a local entity for a small distributed team */
  annualEntitySavingsUsd: number;
}
