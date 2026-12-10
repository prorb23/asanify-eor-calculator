import { useMemo, useState } from 'react';
import { COUNTRY_CONFIGS, COUNTRY_LIST } from './data/countryRules';
import { calculateEorBreakdown } from './engine/eorCalculator';
import type { CountryCode } from './engine/types';
import { AtlasHeader } from './components/AtlasHeader';
import { SalaryConfigurator } from './components/SalaryConfigurator';
import { CostBreakdownVisual } from './components/CostBreakdownVisual';
import { ComplianceOfferPanel } from './components/ComplianceOfferPanel';
import { CountryComparisonStrip } from './components/CountryComparisonStrip';

export function App() {
  const [selectedCode, setSelectedCode] = useState<CountryCode>('IN');
  const [grossByCountry, setGrossByCountry] = useState<Record<CountryCode, number>>({
    IN: COUNTRY_CONFIGS.IN.defaultAnnualGrossLocal,
    US: COUNTRY_CONFIGS.US.defaultAnnualGrossLocal,
    GB: COUNTRY_CONFIGS.GB.defaultAnnualGrossLocal,
    SG: COUNTRY_CONFIGS.SG.defaultAnnualGrossLocal,
  });
  const [roleTitle, setRoleTitle] = useState<string>('Senior Full-Stack Engineer');
  const [showInUsd, setShowInUsd] = useState<boolean>(false);

  const country = COUNTRY_CONFIGS[selectedCode];
  const annualGrossLocal = grossByCountry[selectedCode];

  const result = useMemo(
    () => calculateEorBreakdown(country, annualGrossLocal),
    [country, annualGrossLocal]
  );

  const handleGrossChange = (nextVal: number) => {
    setGrossByCountry((prev) => ({
      ...prev,
      [selectedCode]: nextVal,
    }));
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col relative overflow-x-hidden">
      {/* Ambient radial lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 -top-40 h-96 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.18),transparent_65%)]"
      />

      <AtlasHeader
        countries={COUNTRY_LIST}
        selectedCode={selectedCode}
        onSelectCountry={setSelectedCode}
        showInUsd={showInUsd}
        onToggleUsd={() => setShowInUsd((prev) => !prev)}
      />

      <main className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5 flex-1">
        <SalaryConfigurator
          result={result}
          roleTitle={roleTitle}
          onRoleTitleChange={setRoleTitle}
          annualGrossLocal={annualGrossLocal}
          onGrossChange={handleGrossChange}
          showInUsd={showInUsd}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7">
            <CostBreakdownVisual result={result} showInUsd={showInUsd} />
          </div>
          <div className="lg:col-span-5">
            <ComplianceOfferPanel
              result={result}
              roleTitle={roleTitle}
              showInUsd={showInUsd}
            />
          </div>
        </div>

        <CountryComparisonStrip
          selectedCode={selectedCode}
          onSelectCountry={setSelectedCode}
        />
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] py-4 text-center text-xs text-slate-500">
        Asanify Atlas · Global EOR Cost &amp; Statutory Compliance Studio built for{' '}
        <a
          href="https://asanify.com"
          target="_blank"
          rel="noreferrer"
          className="text-indigo-400 hover:underline"
        >
          Asanify
        </a>
      </footer>
    </div>
  );
}

export default App;
