import type {
  CountryConfig,
  CurrencyCode,
  EorCalculationResult,
  StatutoryLineItem,
} from './types';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Computes deterministic employer statutory taxes, employee take-home pay,
 * Asanify EOR fee, and local-entity savings for a given country & annual gross.
 */
export function calculateEorBreakdown(
  country: CountryConfig,
  annualGrossLocal: number
): EorCalculationResult {
  const safeGross = Math.max(0, annualGrossLocal);
  const monthlyGrossLocal = round2(safeGross / 12);

  let employerTaxes: StatutoryLineItem[] = [];
  let employeeDeductions: StatutoryLineItem[] = [];

  if (country.code === 'IN') {
    const basicMonthly = monthlyGrossLocal * 0.5;
    const epfEmployer = round2(basicMonthly * 0.12);
    const gratuity = round2(basicMonthly * 0.0481);
    const epfEmployee = round2(basicMonthly * 0.12);
    const profTax = monthlyGrossLocal > 15000 ? 200 : 0;
    const annualTaxable = Math.max(0, safeGross - 75000);
    const annualTds = estimateIndiaNewRegimeTax(annualTaxable);
    const monthlyTds = round2(annualTds / 12);

    employerTaxes = [
      {
        id: 'in-epf-er',
        label: 'Employer EPF Contribution',
        rateLabel: '12% of Basic (50% CTC)',
        monthlyAmountLocal: epfEmployer,
        annualAmountLocal: round2(epfEmployer * 12),
        side: 'employer',
        note: 'Mandatory under EPF Act for eligible establishments',
      },
      {
        id: 'in-gratuity',
        label: 'Gratuity Provision',
        rateLabel: '4.81% of Basic',
        monthlyAmountLocal: gratuity,
        annualAmountLocal: round2(gratuity * 12),
        side: 'employer',
        note: 'Accrued monthly toward 5-year tenure benefit',
      },
    ];

    employeeDeductions = [
      {
        id: 'in-epf-ee',
        label: 'Employee EPF',
        rateLabel: '12% of Basic',
        monthlyAmountLocal: epfEmployee,
        annualAmountLocal: round2(epfEmployee * 12),
        side: 'employee',
        note: 'Matched into employee UAN account',
      },
      {
        id: 'in-pt',
        label: 'Professional Tax',
        rateLabel: 'State Slab',
        monthlyAmountLocal: profTax,
        annualAmountLocal: profTax * 12,
        side: 'employee',
        note: 'Standard state professional tax cap',
      },
      {
        id: 'in-tds',
        label: 'Estimated Income Tax (TDS)',
        rateLabel: 'New Regime',
        monthlyAmountLocal: monthlyTds,
        annualAmountLocal: round2(monthlyTds * 12),
        side: 'employee',
        note: 'Includes ₹75,000 standard deduction',
      },
    ];
  } else if (country.code === 'US') {
    const ssCapMonthly = 168600 / 12;
    const socialSecurity = round2(Math.min(monthlyGrossLocal, ssCapMonthly) * 0.062);
    const medicare = round2(monthlyGrossLocal * 0.0145);
    const futaSuta = round2(Math.min(monthlyGrossLocal, 1200) * 0.032);
    const k401Match = round2(monthlyGrossLocal * 0.03);
    const fedWithholding = round2(monthlyGrossLocal * 0.175);

    employerTaxes = [
      {
        id: 'us-ss',
        label: 'Employer Social Security (OASDI)',
        rateLabel: '6.2% (capped)',
        monthlyAmountLocal: socialSecurity,
        annualAmountLocal: round2(socialSecurity * 12),
        side: 'employer',
        note: 'FICA OASDI up to $168,600 annual wage base',
      },
      {
        id: 'us-med',
        label: 'Employer Medicare',
        rateLabel: '1.45%',
        monthlyAmountLocal: medicare,
        annualAmountLocal: round2(medicare * 12),
        side: 'employer',
        note: 'Uncapped FICA hospital insurance',
      },
      {
        id: 'us-futa',
        label: 'FUTA / SUTA Unemployment',
        rateLabel: '~3.2% blended',
        monthlyAmountLocal: futaSuta,
        annualAmountLocal: round2(futaSuta * 12),
        side: 'employer',
        note: 'Federal + average state unemployment rate',
      },
      {
        id: 'us-401k',
        label: '401(k) Safe-Harbor Match',
        rateLabel: '3.0% benchmark',
        monthlyAmountLocal: k401Match,
        annualAmountLocal: round2(k401Match * 12),
        side: 'employer',
        note: 'Competitive US tech benefits benchmark',
      },
    ];

    employeeDeductions = [
      {
        id: 'us-ee-fica',
        label: 'Employee FICA (SS + Medicare)',
        rateLabel: '7.65%',
        monthlyAmountLocal: round2(socialSecurity + medicare),
        annualAmountLocal: round2((socialSecurity + medicare) * 12),
        side: 'employee',
        note: 'Statutory employee payroll contribution',
      },
      {
        id: 'us-fed',
        label: 'Est. Federal + State Withholding',
        rateLabel: '~17.5% eff.',
        monthlyAmountLocal: fedWithholding,
        annualAmountLocal: round2(fedWithholding * 12),
        side: 'employee',
        note: 'Single filer effective withholding estimate',
      },
    ];
  } else if (country.code === 'GB') {
    const niThresholdMonthly = 758;
    const employerNi = round2(
      Math.max(0, monthlyGrossLocal - niThresholdMonthly) * 0.138
    );
    const pensionEr = round2(monthlyGrossLocal * 0.03);
    const employeeNi = round2(
      Math.max(0, monthlyGrossLocal - 1048) * 0.08
    );
    const payeTax = round2(Math.max(0, monthlyGrossLocal - 1048) * 0.22);

    employerTaxes = [
      {
        id: 'gb-ni',
        label: 'Employer Class 1 National Insurance',
        rateLabel: '13.8% above £758/mo',
        monthlyAmountLocal: employerNi,
        annualAmountLocal: round2(employerNi * 12),
        side: 'employer',
        note: 'HMRC secondary threshold £9,100/yr',
      },
      {
        id: 'gb-pension',
        label: 'Workplace Pension (Auto-Enrolment)',
        rateLabel: '3.0% minimum',
        monthlyAmountLocal: pensionEr,
        annualAmountLocal: round2(pensionEr * 12),
        side: 'employer',
        note: 'Statutory UK employer pension floor',
      },
    ];

    employeeDeductions = [
      {
        id: 'gb-ee-ni',
        label: 'Employee National Insurance',
        rateLabel: '8.0% main rate',
        monthlyAmountLocal: employeeNi,
        annualAmountLocal: round2(employeeNi * 12),
        side: 'employee',
        note: 'Above £12,570 primary threshold',
      },
      {
        id: 'gb-paye',
        label: 'Estimated PAYE Income Tax',
        rateLabel: '~22% blended',
        monthlyAmountLocal: payeTax,
        annualAmountLocal: round2(payeTax * 12),
        side: 'employee',
        note: 'Reflects £12,570 personal allowance',
      },
    ];
  } else {
    // Singapore
    const cpfCeiling = 6800;
    const cappedWage = Math.min(monthlyGrossLocal, cpfCeiling);
    const cpfEr = round2(cappedWage * 0.17);
    const sdl = round2(Math.min(11.25, Math.max(2, monthlyGrossLocal * 0.0025)));
    const cpfEe = round2(cappedWage * 0.2);
    const irasTax = round2(Math.max(0, (safeGross - 20000) * 0.07) / 12);

    employerTaxes = [
      {
        id: 'sg-cpf-er',
        label: 'Employer CPF Contribution',
        rateLabel: '17% (capped S$6.8k/mo)',
        monthlyAmountLocal: cpfEr,
        annualAmountLocal: round2(cpfEr * 12),
        side: 'employer',
        note: 'Age <= 55 Citizen/PR Ordinary Wage rate',
      },
      {
        id: 'sg-sdl',
        label: 'Skills Development Levy (SDL)',
        rateLabel: '0.25% (cap S$11.25)',
        monthlyAmountLocal: sdl,
        annualAmountLocal: round2(sdl * 12),
        side: 'employer',
        note: 'Mandatory MOM workforce training levy',
      },
    ];

    employeeDeductions = [
      {
        id: 'sg-cpf-ee',
        label: 'Employee CPF Contribution',
        rateLabel: '20% (capped S$6.8k/mo)',
        monthlyAmountLocal: cpfEe,
        annualAmountLocal: round2(cpfEe * 12),
        side: 'employee',
        note: 'Allocated to OA, SA & MediSave accounts',
      },
      {
        id: 'sg-iras',
        label: 'Estimated IRAS Income Tax',
        rateLabel: 'Progressive',
        monthlyAmountLocal: irasTax,
        annualAmountLocal: round2(irasTax * 12),
        side: 'employee',
        note: 'Resident progressive tax estimate',
      },
    ];
  }

  const totalEmployerTaxMonthlyLocal = round2(
    employerTaxes.reduce((sum, item) => sum + item.monthlyAmountLocal, 0)
  );
  const totalEmployeeDeductionMonthlyLocal = round2(
    employeeDeductions.reduce((sum, item) => sum + item.monthlyAmountLocal, 0)
  );
  const netTakeHomeMonthlyLocal = round2(
    Math.max(0, monthlyGrossLocal - totalEmployeeDeductionMonthlyLocal)
  );
  const eorFeeMonthlyLocal = round2(country.eorMonthlyFeeUsd * country.fxPerUsd);
  const totalEmployerMonthlyLocal = round2(
    monthlyGrossLocal + totalEmployerTaxMonthlyLocal + eorFeeMonthlyLocal
  );
  const totalEmployerAnnualLocal = round2(totalEmployerMonthlyLocal * 12);

  const totalEmployerMonthlyUsd = round2(totalEmployerMonthlyLocal / country.fxPerUsd);
  const totalEmployerAnnualUsd = round2(totalEmployerAnnualLocal / country.fxPerUsd);

  const employerBurdenPct =
    monthlyGrossLocal > 0
      ? round2((totalEmployerTaxMonthlyLocal / monthlyGrossLocal) * 100)
      : 0;
  const takeHomePct =
    monthlyGrossLocal > 0
      ? round2((netTakeHomeMonthlyLocal / monthlyGrossLocal) * 100)
      : 0;

  const annualEntitySavingsUsd = Math.max(
    0,
    Math.round(
      (country.localEntityMonthlyOverheadUsd - country.eorMonthlyFeeUsd) * 12
    )
  );

  return {
    country,
    annualGrossLocal: safeGross,
    monthlyGrossLocal,
    employerTaxes,
    employeeDeductions,
    totalEmployerTaxMonthlyLocal,
    totalEmployeeDeductionMonthlyLocal,
    netTakeHomeMonthlyLocal,
    eorFeeMonthlyLocal,
    totalEmployerMonthlyLocal,
    totalEmployerAnnualLocal,
    totalEmployerMonthlyUsd,
    totalEmployerAnnualUsd,
    employerBurdenPct,
    takeHomePct,
    annualEntitySavingsUsd,
  };
}

function estimateIndiaNewRegimeTax(taxableIncome: number): number {
  if (taxableIncome <= 700000) return 0; // Sec 87A rebate
  let tax = 0;
  const slabs: Array<[number, number, number]> = [
    [300000, 700000, 0.05],
    [700000, 1000000, 0.1],
    [1000000, 1200000, 0.15],
    [1200000, 1500000, 0.2],
    [1500000, Infinity, 0.3],
  ];
  for (const [low, high, rate] of slabs) {
    if (taxableIncome > low) {
      tax += (Math.min(taxableIncome, high) - low) * rate;
    }
  }
  return Math.round(tax * 1.04); // 4% Health & Education Cess
}

/**
 * Formats a monetary value in either local currency or USD.
 */
export function formatMoney(
  amountLocal: number,
  currency: CurrencyCode,
  fxPerUsd: number,
  showInUsd: boolean
): string {
  const value = showInUsd ? amountLocal / fxPerUsd : amountLocal;
  const targetCurrency: CurrencyCode = showInUsd ? 'USD' : currency;
  const locale = targetCurrency === 'INR' ? 'en-IN' : 'en-US';

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: targetCurrency,
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}
