import { lazy, Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';

const ReactCompareSlider = lazy(() => import('react-compare-slider').then((m) => ({ default: m.ReactCompareSlider })));

const ASPECTS = [
  {
    id: 'budget',
    indiaTitle: '₹60,00,000 – ₹1,10,00,000',
    indiaLine: 'Full-course private-college band; state, quota, and year move it in both directions.',
    russiaTitle: '₹23,00,000 – ₹30,50,000',
    russiaLine: 'Tuition, hostel, and food across the five sample universities at the cached 1.05 rate; visa and flights are extra.'
  },
  {
    id: 'hostel',
    indiaTitle: 'Hostel or day scholar, college by college',
    indiaLine: 'Hostel blocks and rules differ by college; many private campuses separate boys and girls hostel quota by year.',
    russiaTitle: 'Heated hostel blocks, 20 to 24 °C inside',
    russiaLine: 'Sample universities list hostel places with central heating through the winter; rooms are compact and shared.'
  },
  {
    id: 'transparency',
    indiaTitle: 'Fees move with quota and management categories',
    indiaLine: 'The same seat can carry different fee heads; ask for the year-wise written fee sheet before you commit.',
    russiaTitle: 'Year-wise written fee sheet [SAMPLE DATA]',
    russiaLine: 'Sample listings publish tuition, hostel, and food separately; ask the university for the current-cycle sheet in writing.'
  },
  {
    id: 'winter',
    indiaTitle: 'Mild winters in most of India',
    indiaLine: 'Clothing costs and heating needs stay low across most Indian cities.',
    russiaTitle: '0 to -25 °C outside, heated inside',
    russiaLine: 'Sample cities average -6 to -11 °C in winter; university buildings and hostels stay centrally heated at 20 to 24 °C.'
  }
];

function Panel({ tone, label, title, line }) {
  const dark = tone === 'dark';
  return (
    <div
      className={`flex h-full w-full flex-col justify-end gap-2 p-5 ${dark ? 'bg-black text-cream' : 'bg-cream text-black'}`}
    >
      <p className={`font-mono text-[10px] tracking-widest ${dark ? 'text-cream/80' : 'text-ink'}`}>{label}</p>
      <p className={`font-display text-lg font-bold leading-snug sm:text-xl ${dark ? 'text-yellow' : 'text-black'}`}>
        {title}
      </p>
      <p className={`max-w-md font-body text-sm font-light ${dark ? 'text-cream' : 'text-ink'}`}>{line}</p>
    </div>
  );
}

/** India private [ESTIMATED BENCHMARK] vs Russia govt [SAMPLE DATA] comparison. */
export default function CompareSection() {
  const { t } = useTranslation();
  const [aspectId, setAspectId] = useState('budget');
  const aspect = ASPECTS.find((item) => item.id === aspectId) || ASPECTS[0];

  return (
    <section id="compare" aria-labelledby="compare-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs tracking-widest">{t('compare.kicker')}</p>
        <h2 id="compare-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          {t('compare.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body font-light text-cream">{t('compare.intro')}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t('compare.title')}>
        {ASPECTS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setAspectId(item.id)}
            aria-pressed={aspectId === item.id}
            className={`inline-flex min-h-[44px] items-center border px-4 font-mono text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
              aspectId === item.id
                ? 'border-black bg-yellow text-black'
                : 'border-black bg-white text-black hover:bg-cream'
            }`}
          >
            {t(`compare.${item.id}`)}
          </button>
        ))}
      </div>

      <div className="mt-4 border border-editorial" data-testid="compare-slider">
        <Suspense fallback={<div className="grid h-[420px] place-items-center bg-cream"><p className="font-mono text-xs text-ink">…</p></div>}>
          <ReactCompareSlider
            itemOne={<Panel tone="light" label={t('compare.india')} title={aspect.indiaTitle} line={aspect.indiaLine} />}
            itemTwo={<Panel tone="dark" label={t('compare.russia')} title={aspect.russiaTitle} line={aspect.russiaLine} />}
            style={{ width: '100%', height: 420 }}
            keyboardIncrement="5%"
            aria-label={t('compare.dragAria')}
          />
        </Suspense>
      </div>
      <p className="mt-2 font-mono text-xs text-ink">
        {t('compare.india')} ← → {t('compare.russia')}
      </p>
    </section>
  );
}
