import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { MoveHorizontal } from 'lucide-react';

const ReactCompareSlider = lazy(() => import('react-compare-slider').then((m) => ({ default: m.ReactCompareSlider })));

/**
 * Rich India-private vs Russia-government dossier, compared row for row
 * inside react-compare-slider: dragging the divider reveals the matching
 * fact on both layers, so the handle feels genuinely informative for
 * parents. Rows are fixed-height and mirrored so labels line up exactly.
 */
const ROWS = [
  {
    id: 'budget',
    india: { value: '₹75L – ₹1.2Cr+', note: 'Private medical colleges; management quota pushes the top end higher [ESTIMATED BENCHMARK].' },
    russia: { value: '₹18L – ₹32L', note: 'Six-year tuition + hostel across the sample universities at current rates [SAMPLE DATA].' }
  },
  {
    id: 'capitation',
    india: { value: 'High / management quota', note: 'Capitation and donation demands are common at private colleges; ask for every fee head in writing.' },
    russia: { value: 'Zero donation — direct merit', note: 'Admission runs on NEET qualification plus 12th PCB; no donation line item exists.' }
  },
  {
    id: 'hostel',
    india: { value: 'Extra / variable', note: 'Hostel and mess charges vary college by college and are rarely bundled into the quoted fee.' },
    russia: { value: 'University hostel + Indian mess', note: 'Sample universities list on-campus hostels with Indian mess options [SAMPLE DATA].' }
  },
  {
    id: 'licensing',
    india: { value: 'NEET + high state cutoffs', note: 'A private MBBS seat still depends on state counselling cutoffs every year.' },
    russia: { value: 'NEET + NMC FMGL 2021 compliant', note: 'Graduates return through the FMGL route; verify each university on nmc.org.in.' }
  },
  {
    id: 'medium',
    india: { value: 'English', note: 'Medium of instruction can differ by college and even by year; confirm in writing.' },
    russia: { value: 'Full 6-year English medium', note: 'Sample programmes run in English for all six years; ask for the medium-of-instruction letter.' }
  }
];

const ROW_HEIGHT = 'min-h-[72px]';

function IndiaPanel() {
  const { t } = useTranslation();
  return (
    <div className="flex h-full w-full flex-col bg-white text-black">
      <div className="border-b border-editorial bg-cream px-5 py-3">
        <p className="font-display text-base font-bold text-black">{t('compare.indiaTitle')}</p>
        <p className="font-mono text-[10px] text-muted">{t('compare.indiaTag')}</p>
      </div>
      <div className="flex flex-1 flex-col justify-center">
        {ROWS.map((row) => (
          <div key={row.id} className={`flex flex-col justify-center gap-0.5 border-b border-editorial px-5 py-2.5 ${ROW_HEIGHT}`}>
            <p className="font-mono text-[10px] text-muted">{t(`compare.row_${row.id}`)}</p>
            <p className="font-body text-sm font-medium text-crimson">{row.india.value}</p>
            <p className="font-body text-xs leading-snug text-ink">{row.india.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RussiaPanel() {
  const { t } = useTranslation();
  return (
    <div className="flex h-full w-full flex-col bg-night text-right text-herotext">
      <div className="border-b border-white/12 bg-night-2 px-5 py-3 text-right">
        <p className="font-display text-base font-bold text-herotext">{t('compare.russiaTitle')}</p>
        <p className="font-mono text-[10px] text-herotext-2">{t('compare.russiaTag')}</p>
      </div>
      <div className="flex flex-1 flex-col justify-center">
        {ROWS.map((row) => (
          <div key={row.id} className={`flex flex-col justify-center gap-0.5 border-b border-white/12 border-r-2 border-r-teal px-5 py-2.5 ${ROW_HEIGHT}`}>
            <p className="font-mono text-[10px] text-herotext-2">{t(`compare.row_${row.id}`)}</p>
            <p className="font-body text-sm font-medium text-[#FBBF24]">{row.russia.value}</p>
            <p className="font-body text-xs leading-snug text-herotext-2">{row.russia.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** India private [ESTIMATED BENCHMARK] vs Russia govt [SAMPLE DATA] comparison. */
export default function CompareSection() {
  const { t } = useTranslation();

  return (
    <section id="compare" aria-labelledby="compare-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs text-herotext-2">{t('compare.kicker')}</p>
        <h2 id="compare-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('compare.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">{t('compare.intro')}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-editorial bg-white px-4 py-2 font-body text-xs font-medium text-ink" aria-hidden="true">
          <MoveHorizontal size={16} strokeWidth={1.5} aria-hidden="true" />
          {t('compare.dragPill')}
        </span>
        <p className="font-mono text-xs text-muted">
          {t('compare.indiaTag')} ← → {t('compare.russiaTag')}
        </p>
      </div>

      <div className="mt-3 overflow-hidden rounded-xl border border-editorial" data-testid="compare-slider">
        <Suspense
          fallback={
            <div className="grid h-[460px] grid-cols-1 place-items-center bg-cream">
              <p className="font-mono text-xs text-ink">…</p>
            </div>
          }
        >
          <ReactCompareSlider
            itemOne={<IndiaPanel />}
            itemTwo={<RussiaPanel />}
            style={{ width: '100%', height: 460 }}
            keyboardIncrement="5%"
            aria-label={t('compare.dragAria')}
          />
        </Suspense>
      </div>
    </section>
  );
}
