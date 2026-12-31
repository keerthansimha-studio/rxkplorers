import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';

const CompareSliderInner = lazy(() => import('./CompareSliderInner.jsx'));

const ROWS = [
  { key: 'row_budget', india: '₹75L – ₹1.2Cr+', russia: '₹18L – ₹32L', testid: 'row-budget' },
  { key: 'row_capitation', india: 'High / management quota', russia: 'Zero donation, NEET merit', testid: 'row-capitation' },
  { key: 'row_hostel', india: 'Extra / variable', russia: 'University hostel + Indian mess', testid: 'row-hostel' },
  { key: 'row_licensing', india: 'NEET + state cutoffs', russia: 'NEET + NMC FMGL 2021 compliant', testid: 'row-licensing' },
  { key: 'row_medium', india: 'Varies', russia: 'Full 6-year English', testid: 'row-medium' }
];

/**
 * #compare island: five comparison fronts inside one react-compare-slider
 * (lazy chunk), Loopsii paper on both layers and a crisp ink pill handle.
 * Loaded in a fixed-height frame so the lazy chunk cannot shift layout.
 */
export default function CompareIsland() {
  const { t } = useTranslation();

  return (
    <section id="compare" aria-labelledby="compare-title" className="scroll-mt-24 py-16 lg:py-24" data-testid="compare-island">
      <div className="mx-auto max-w-6xl px-5">
        <p className="script-eyebrow">{t('islands.compare.eyebrow', '')}</p>
        <h2
          id="compare-title"
          className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-ink"
        >
          {t('islands.compare.title', '')}
        </h2>

        <div className="card-paper mt-8 overflow-hidden rounded-[16px] border border-hairline">
          <div className="min-h-[430px]" data-testid="compare-frame">
            <Suspense fallback={<div className="grid min-h-[430px] place-items-center text-[14px] text-ink-soft">{t('budget.loading', 'Loading…')}</div>}>
              <CompareSliderInner rows={ROWS} />
            </Suspense>
          </div>
        </div>

        <p className="mt-3 font-mono text-[11px] text-ink-soft">{t('islands.compare.footnote', '')}</p>
      </div>
    </section>
  );
}
