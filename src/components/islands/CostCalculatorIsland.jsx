import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useColleges } from '../../hooks/useColleges.js';
import { useFxRate } from '../../hooks/useFxRate.js';
import { formatInr } from '../../lib/collegeMath.js';
import { setBudgetSummary } from '../../lib/sessionBrief.js';
import FeeEstimatePdf from '../sections/FeeEstimatePdf.jsx';
import {
  buildQuote,
  buildQuoteBrief,
  buildQuoteUrl,
  createWhatsAppShareLink,
  parseQuoteParams,
  sanitizeText
} from '../../lib/quote.js';

const YearChart = lazy(() => import('./YearChart.jsx'));

// One-time Y1 delta: arrival, documentation and initial setup (indicative).
const ARRIVAL_ONE_TIME_INR = 90000;
const DEFAULT_TRAVEL = 60000;
const DEFAULT_BENCHMARK_LOW = 6000000;
const DEFAULT_BENCHMARK_HIGH = 11000000;

const ITEM_COLORS = ['#92BDD3', '#E4A657', '#A3C2A0', '#BCE6FA'];

const field =
  'min-h-[44px] w-full rounded-[12px] border border-hairline bg-white px-3 font-mono text-[13px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] disabled:bg-paper-alt disabled:text-ink-soft';

const ITEM_KEYS = [
  { key: 'tuition', label: 'islands.costs.itemTuition', color: ITEM_COLORS[0] },
  { key: 'hostel', label: 'islands.costs.itemHousing', color: ITEM_COLORS[1] },
  { key: 'food', label: 'islands.costs.itemFood', color: ITEM_COLORS[2] },
  { key: 'travel', label: 'islands.costs.itemTravel', color: ITEM_COLORS[3] }
];

/**
 * #costs island: the six-year calculator on warm paper. All V2 quote/FX
 * semantics preserved (allowlisted ?c=&h=&hc=&f=&t= round-trip, live FX with
 * 1.05 fallback, WhatsApp share); Y1 now carries the one-time arrival delta
 * and the India benchmark is an editable shaded band, not identical bars.
 */
export default function CostCalculatorIsland() {
  const { t } = useTranslation();
  const { data: colleges } = useColleges();
  const fx = useFxRate();

  const [inputs, setInputs] = useState(() => {
    const initial = {
      collegeId: null,
      hostelMode: 'uni',
      hostelCustom: '48000',
      foodMode: 'sample',
      foodCustom: '90000',
      travel: String(DEFAULT_TRAVEL),
      benchmarkLow: String(DEFAULT_BENCHMARK_LOW),
      benchmarkHigh: String(DEFAULT_BENCHMARK_HIGH)
    };
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const quote = parseQuoteParams(search, []);
    if (quote) {
      if (quote.hostelMode) initial.hostelMode = quote.hostelMode;
      if (quote.hostelCustom !== null) {
        initial.hostelMode = 'custom';
        initial.hostelCustom = String(quote.hostelCustom);
      }
      if (quote.foodCustom !== null) {
        initial.foodMode = 'custom';
        initial.foodCustom = String(quote.foodCustom);
      }
      if (quote.travel !== null) initial.travel = String(quote.travel);
    }
    return initial;
  });

  const pendingCollegeRef = useRef(null);
  if (pendingCollegeRef.current === null) {
    pendingCollegeRef.current = sanitizeText(
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('c') || '' : '',
      60
    ) || undefined;
  }

  useEffect(() => {
    if (!colleges.length) return;
    setInputs((prev) => {
      if (prev.collegeId && colleges.some((item) => item.id === prev.collegeId)) return prev;
      const intended = pendingCollegeRef.current;
      const target = intended && colleges.some((item) => item.id === intended)
        ? intended
        : colleges[0]?.id ?? null;
      pendingCollegeRef.current = undefined;
      return { ...prev, collegeId: target };
    });
  }, [colleges]);

  const college = colleges.find((item) => item.id === inputs.collegeId) || colleges[0];

  const calc = useMemo(() => {
    if (!college) return null;
    const rate = fx.rate;
    const tuitionRubAnnual = Number(college.annualTuitionRub) || 0;
    const hostelRubAnnual = Number(college.hostelRub) || 0;
    const tuitionAnnualInr = Math.round(tuitionRubAnnual * rate);
    const hostelAnnualInr = inputs.hostelMode === 'custom'
      ? Math.max(0, Math.min(Math.round(Number(inputs.hostelCustom) || 0), 2000000))
      : Math.round(hostelRubAnnual * rate);
    const foodAnnualInr = inputs.foodMode === 'custom'
      ? Math.max(0, Math.min(Math.round(Number(inputs.foodCustom) || 0), 2000000))
      : Math.round(Number(college.yearlyFoodInr) || 0);
    const travelAnnualInr = Math.max(0, Math.min(Math.round(Number(inputs.travel) || 0), 1000000));
    const annualTotal = tuitionAnnualInr + hostelAnnualInr + foodAnnualInr + travelAnnualInr;
    return {
      tuitionRubAnnual,
      hostelRubAnnual,
      tuitionAnnualInr,
      hostelAnnualInr,
      foodAnnualInr,
      travelAnnualInr,
      annualTotal,
      totals: {
        tuition: tuitionAnnualInr * 6,
        hostel: hostelAnnualInr * 6,
        food: foodAnnualInr * 6,
        travel: travelAnnualInr * 6,
        total: annualTotal * 6 + ARRIVAL_ONE_TIME_INR
      }
    };
  }, [college, inputs.hostelMode, inputs.hostelCustom, inputs.foodMode, inputs.foodCustom, inputs.travel, fx.rate]);

  const benchmarkLow = Math.max(0, Math.min(Math.round(Number(inputs.benchmarkLow) || 0), 20000000));
  const benchmarkHigh = Math.max(benchmarkLow, Math.min(Math.round(Number(inputs.benchmarkHigh) || 0), 20000000));

  const chartData = useMemo(() => (calc
    ? Array.from({ length: 6 }, (_, index) => ({
      year: `Y${index + 1}`,
      recurring: calc.annualTotal,
      oneTime: index === 0 ? ARRIVAL_ONE_TIME_INR : 0,
      total: calc.annualTotal + (index === 0 ? ARRIVAL_ONE_TIME_INR : 0)
    }))
    : []), [calc]);

  useEffect(() => {
    if (!calc || !college) return;
    setBudgetSummary(`${college.name} (${college.city}): ${formatInr(calc.totals.total)} for 6 years`);
  }, [calc, college]);

  const quote = useMemo(() => (college
    ? buildQuote({
      hostelMode: inputs.hostelMode,
      hostelCustom: inputs.hostelCustom,
      foodMode: inputs.foodMode,
      foodCustom: inputs.foodCustom,
      travel: inputs.travel
    })
    : null), [college, inputs]);

  const quoteUrl = useMemo(() => (college && quote ? buildQuoteUrl(college.id, quote) : ''), [college, quote]);

  useEffect(() => {
    if (quoteUrl) {
      try {
        window.history.replaceState(null, '', quoteUrl);
      } catch {
        // Sandboxed or file contexts: the displayed link still works.
      }
    }
  }, [quoteUrl]);

  const waHref = useMemo(() => {
    if (!college || !calc || !quoteUrl) return '';
    const brief = buildQuoteBrief(college, calc.totals, fx.line, quoteUrl);
    return createWhatsAppShareLink(brief) || '';
  }, [college, calc, quoteUrl, fx.line]);

  // Quiet toast badge once the visitor starts interacting.
  const [estimateReady, setEstimateReady] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  useEffect(() => {
    if (!estimateReady) return;
    setToastVisible(true);
    const timer = window.setTimeout(() => setToastVisible(false), 4000);
    return () => window.clearTimeout(timer);
  }, [estimateReady, inputs]);

  const [copyStatus, setCopyStatus] = useState('');
  const linkInputRef = useRef(null);

  async function handleCopy() {
    if (!quoteUrl) return;
    try {
      await window.navigator.clipboard.writeText(quoteUrl);
      setCopyStatus(t('islands.costs.copied'));
    } catch {
      const input = linkInputRef.current;
      if (input) {
        input.focus();
        input.select();
      }
      setCopyStatus(t('islands.costs.copyBlocked'));
    }
  }

  const update = (key) => (event) => {
    setEstimateReady(true);
    setInputs((prev) => ({ ...prev, [key]: event.target.value }));
  };

  if (!college || !calc) {
    return (
      <section id="costs" aria-labelledby="costs-title" className="bg-notebook-grid py-16 lg:py-24" data-testid="costs-island">
        <div className="mx-auto max-w-6xl px-5">
          <div className="card-paper rounded-[16px] border border-hairline p-8 text-[15px] text-ink-soft">{t('budget.loading', 'Loading…')}</div>
        </div>
      </section>
    );
  }

  return (
    <section id="costs" aria-labelledby="costs-title" className="bg-notebook-grid scroll-mt-24 py-16 lg:py-24" data-testid="costs-island">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="script-eyebrow">{t('islands.costs.eyebrow', '')}</p>
            <h2
              id="costs-title"
              className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-ink"
            >
              {t('islands.costs.title', '')}
            </h2>
            <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-ink-soft">{t('islands.costs.intro', '')}</p>
          </div>
          <div className="flex items-center gap-2" data-testid="fx-chip-wrap">
            <span className="inline-flex items-center rounded-full bg-lime px-3 py-1.5 font-mono text-[12px] font-medium text-ink" data-testid="fx-chip">
              {t('islands.costs.fxChip', { rate: fx.rate.toFixed(2) })}
            </span>
            {!fx.live && <span className="font-mono text-[11px] text-ink-soft">{t('islands.costs.fxCached', '')}</span>}
          </div>
        </div>

        <div aria-live="polite" className="pointer-events-none fixed left-1/2 top-20 z-40 -translate-x-1/2">
          {toastVisible && (
            <p className="rounded-full border border-hairline bg-white px-4 py-2 font-display text-[14px] font-medium text-ink shadow-[0_8px_24px_rgba(28,28,26,0.12)]" data-testid="estimate-toast">
              {t('islands.costs.estimateReady', '')}
            </p>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Inputs card */}
          <div className="card-paper rounded-[16px] border border-hairline p-6 lg:col-span-5" data-testid="calc-inputs">
            <p className="mono-micro">{t('islands.costs.inputsTitle', '')}</p>
            <div className="mt-4 grid grid-cols-1 gap-4">
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('budget.university', '')}
                <select value={college?.id || ''} onChange={update('collegeId')} className={field} data-testid="calc-university">
                  {colleges.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}, {item.city}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('budget.housing', '')}
                <select value={inputs.hostelMode} onChange={update('hostelMode')} className={field} data-testid="calc-housing">
                  <option value="uni">{t('budget.hostelUni', { inr: formatInr(Math.round((Number(college.hostelRub) || 0) * fx.rate)) })}</option>
                  <option value="custom">{t('budget.hostelCustom', '')}</option>
                </select>
              </label>
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('budget.customHousing', '')}
                <input
                  type="number" min="0" max="2000000" step="1000" inputMode="numeric"
                  value={inputs.hostelCustom} onChange={update('hostelCustom')}
                  disabled={inputs.hostelMode !== 'custom'} className={field}
                />
              </label>
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('budget.food', '')}
                <select value={inputs.foodMode} onChange={update('foodMode')} className={field}>
                  <option value="sample">{t('budget.foodSample', { inr: formatInr(Number(college.yearlyFoodInr) || 0) })}</option>
                  <option value="custom">{t('budget.customFood', '')}</option>
                </select>
              </label>
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('budget.customFoodLabel', '')}
                <input
                  type="number" min="0" max="2000000" step="1000" inputMode="numeric"
                  value={inputs.foodCustom} onChange={update('foodCustom')}
                  disabled={inputs.foodMode !== 'custom'} className={field}
                />
              </label>
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('budget.travel', '')}
                <input
                  type="number" min="0" max="1000000" step="1000" inputMode="numeric"
                  value={inputs.travel} onChange={update('travel')} className={field} data-testid="calc-travel"
                />
              </label>
              <div className="grid grid-cols-2 gap-3 border-t border-hairline pt-4">
                <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                  {t('islands.costs.benchmarkLow', '')}
                  <input
                    type="number" min="0" max="20000000" step="100000" inputMode="numeric"
                    value={inputs.benchmarkLow} onChange={update('benchmarkLow')} className={field} data-testid="calc-bench-low"
                  />
                </label>
                <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                  {t('islands.costs.benchmarkHigh', '')}
                  <input
                    type="number" min="0" max="20000000" step="100000" inputMode="numeric"
                    value={inputs.benchmarkHigh} onChange={update('benchmarkHigh')} className={field} data-testid="calc-bench-high"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Results card */}
          <div className="lg:col-span-7">
            <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8" data-testid="calc-result">
              <p className="mono-micro">{t('islands.costs.totalLabel', '')}</p>
              <p
                className="mt-2 font-display text-[clamp(2.4rem,6vw,4rem)] font-bold leading-[1.05] tabular-nums tracking-[-0.02em] text-ink"
                data-testid="calc-total"
              >
                {formatInr(calc.totals.total)}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                {ITEM_KEYS.map(({ key, label, color }, i) => (
                  <div key={key}>
                    <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink-soft">
                      <span className="h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: color }} aria-hidden="true" />
                      {t(label, '')}
                    </p>
                    <p className="mt-0.5 font-display text-[17px] font-semibold tabular-nums text-ink" data-testid={`calc-item-${key}`}>
                      {formatInr(calc.totals[key])}
                    </p>
                    {i === 0 && (
                      <p className="font-mono text-[10px] text-ink-soft">
                        {formatRubLine(calc.tuitionRubAnnual)}
                      </p>
                    )}
                    {i === 1 && inputs.hostelMode !== 'custom' && (
                      <p className="font-mono text-[10px] text-ink-soft">{formatRubLine(calc.hostelRubAnnual)}</p>
                    )}
                  </div>
                ))}
              </div>

              {/* quote round-trip */}
              <div className="mt-6 border-t border-hairline pt-5">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopy}
                    data-testid="copy-quote"
                    className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 text-[14px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:bg-[#2A2A26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
                  >
                    {t('islands.costs.copyLink', '')}
                  </button>
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="wa-share"
                      className="inline-flex min-h-[44px] items-center rounded-full border border-hairline bg-white px-5 text-[14px] font-medium text-ink transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
                    >
                      {t('islands.costs.waShare', '')}
                    </a>
                  )}
                </div>
                <p aria-live="polite" className="mt-2 min-h-[20px] text-[13px] font-medium text-ink-soft" data-testid="copy-status">{copyStatus}</p>
                <input
                  ref={linkInputRef}
                  readOnly
                  value={quoteUrl}
                  aria-label={t('islands.costs.quoteLabel', '')}
                  data-testid="quote-url"
                  className="mt-1 w-full rounded-[12px] border border-hairline bg-paper-alt px-3 py-2 font-mono text-[12px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
                />
              </div>

              <p className="mt-4 font-mono text-[11px] leading-relaxed text-ink-soft">{t('islands.costs.footnote', '')}</p>
            </div>

            {/* Year-by-year chart */}
            <div className="card-paper mt-6 rounded-[16px] border border-hairline p-6 sm:p-8" data-testid="calc-chart-card">
              <p className="mono-micro">{t('islands.costs.chartTitle', '')}</p>
              <div className="mt-4 h-[320px] w-full">
                <Suspense fallback={<div className="h-full w-full animate-none rounded-[12px] bg-paper-alt" />}>
                  <YearChart
                    data={chartData}
                    benchmarkAnnualLow={Math.round(benchmarkLow / 6)}
                    benchmarkAnnualHigh={Math.round(benchmarkHigh / 6)}
                    recurringLabel={t('islands.costs.recurring', '')}
                    oneTimeLabel={t('islands.costs.oneTime', '')}
                  />
                </Suspense>
              </div>
              <p className="mt-3 font-mono text-[11px] leading-relaxed text-ink-soft">{t('islands.costs.chartNote', '')}</p>
            </div>
          </div>
        </div>

        {/* Personalised PDF */}
        <div className="mt-10">
          <p className="script-eyebrow">{t('islands.costs.pdfHeading', '')}</p>
          <div className="mt-3 min-h-[761px] max-w-3xl lg:min-h-[543px]">
            <FeeEstimatePdf />
          </div>
        </div>
      </div>
    </section>
  );
}

function formatRubLine(rubAnnual) {
  if (!Number.isFinite(Number(rubAnnual)) || !rubAnnual) return '';
  return `${Number(rubAnnual).toLocaleString('en-IN')} RUB/yr`;
}
