import { describe, expect, it } from 'vitest';
import { COUNTRY_CONFIGS } from '../../data/countryRules';
import { calculateEorBreakdown } from '../eorCalculator';
import { buildOfferBriefMarkdown } from '../complianceChecklist';

describe('complianceChecklist', () => {
  it('generates a complete Markdown offer & compliance brief', () => {
    const res = calculateEorBreakdown(
      COUNTRY_CONFIGS.GB,
      COUNTRY_CONFIGS.GB.defaultAnnualGrossLocal
    );
    const md = buildOfferBriefMarkdown(res, 'Staff Product Designer', false);
    expect(md).toContain('Asanify EOR Offer & Compliance Brief — United Kingdom');
    expect(md).toContain('Staff Product Designer');
    expect(md).toContain('HMRC PAYE');
    expect(md).toContain('Asanify EOR Platform Fee');
  });
});
