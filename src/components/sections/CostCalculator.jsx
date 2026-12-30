import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { useColleges } from '../../hooks/useColleges.js';
import { useFxRate } from '../../hooks/useFxRate.js';
import { formatInr } from '../../lib/collegeMath.js';
import {
  buildQuote,
  buildQuoteBrief,
  buildQuoteUrl,
  createWhatsAppShareLink,
  parseQuoteParams,
  sanitizeText
} from '../../lib/quote.js';

const CostChart = lazy(() => import('../charts/CostChart.jsx'));

const DEFAULT_TRAVEL = 60000;
const DEFAULT_BENCHMARK_LOW = 6000000;
const DEFAULT_BENCHMARK_HIGH = 11000000;

const numberField =
  'min-h-[44px] w-full border border-editorial bg-white px-3 font-mono text-sm text-black disabled:bg-cream disabled:text-ink';
const selectField =
  'min-h-[44px] w-full border border-editorial bg-white px-3 font-mono text-sm text-black';

/**
 * Six-year India (private benchmark) vs Russia (sample university) cost
 * calculator. Reads V1 share params on load, recalculates from the live or
 * cached FX rate, and keeps the share URL in sync for copy/WhatsApp.
 */
export default function CostCalculator() {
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
    // Housing/food/travel params validate against allowlists immediately.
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

  // The ?c= param must be validated against the loaded college list, which
  // arrives async; keep the raw value until then.
  const pendingCollegeRef = useRef(null);
  if (pendingCollegeRef.current === null) {
    pendingCollegeRef.current = sanitizeText(
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('c') || '' : '',
      60
    ) || undefined;
  }

  // Apply the college param once the college list is loaded; after that the
  // effect never overrides the user's own selection.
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
    const hostelRubAnnual = inputs.hostelMode === 'custom' ? null : Number(college.hostelRub) || 0;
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
      rows: Array.from({ length: 6 }, (_, index) => ({ year: index + 1, annualTotal })),
      tuitionRubAnnual,
      hostelRubAnnual,
      tuitionAnnualInr,
      hostelAnnualInr,
      foodAnnualInr,
      travelAnnualInr,
      totals: {
        tuition: tuitionAnnualInr * 6,
        hostel: hostelAnnualInr * 6,
        food: foodAnnualInr * 6,
        travel: travelAnnualInr * 6,
        total: annualTotal * 6
      }
    };
  }, [college, inputs.hostelMode, inputs.hostelCustom, inputs.foodMode, inputs.foodCustom, inputs.travel, fx.rate]);

  const benchmarkLow = Math.max(0, Math.min(Math.round(Number(inputs.benchmarkLow) || 0), 20000000));
  const benchmarkHigh = Math.max(benchmarkLow, Math.min(Math.round(Number(inputs.benchmarkHigh) || 0), 20000000));
  const benchmarkMidpoint = Math.round((benchmarkLow + benchmarkHigh) / 2);

  const chartData = useMemo(() => (calc
    ? calc.rows.map((row) => ({
      year: `Y${row.year}`,
      russiaInr: row.annualTotal,
      indiaInr: Math.round(benchmarkMidpoint / 6)
    }))
    : []), [calc, benchmarkMidpoint]);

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

  const [copyStatus, setCopyStatus] = useState('');
  const linkInputRef = useRef(null);

  async function handleCopy() {
    if (!quoteUrl) return;
    try {
      await window.navigator.clipboard.writeText(quoteUrl);
      setCopyStatus('Quote link copied to clipboard.');
    } catch {
      const input = linkInputRef.current;
      if (input) {
        input.focus();
        input.select();
      }
      setCopyStatus('Clipboard access was blocked. Copy the full link shown below by hand.');
    }
  }

  const update = (key) => (event) => setInputs((prev) => ({ ...prev, [key]: event.target.value }));

  if (!college || !calc) {
    return (
      <section id="budget" aria-labelledby="budget-title" className="mx-auto max-w-6xl px-5 py-10">
        <Card><CardContent>Loading university data…</CardContent></Card>
      </section>
    );
  }

  return (
    <section id="budget" aria-labelledby="budget-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs tracking-widest">02 / SIX-YEAR COST CALCULATOR</p>
        <h2 id="budget-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          India private vs. Russia government, in one honest table
        </h2>
        <p className="mt-2 max-w-2xl font-body font-light text-cream">
          University figures are [SAMPLE DATA]. The Indian private range is an [ESTIMATED BENCHMARK]
          you can adjust. Verify every figure on official pages before any payment.
        </p>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Inputs</CardTitle>
          <Badge variant="ink">FX · {fx.line} · 5-SECOND FETCH WINDOW</Badge>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="grid gap-1 font-mono text-xs text-ink">
            UNIVERSITY [SAMPLE DATA]
            <select value={inputs.collegeId} onChange={update('collegeId')} className={selectField}>
              {colleges.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}, {item.city}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            HOUSING
            <select value={inputs.hostelMode} onChange={update('hostelMode')} className={selectField}>
              <option value="uni">University hostel ({formatInr(Math.round((Number(college.hostelRub) || 0) * fx.rate))}/yr INR)</option>
              <option value="custom">Custom housing budget (INR/yr)</option>
            </select>
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            CUSTOM HOUSING (INR / YEAR)
            <input
              type="number" min="0" max="2000000" step="1000" inputMode="numeric"
              value={inputs.hostelCustom} onChange={update('hostelCustom')}
              disabled={inputs.hostelMode !== 'custom'} className={numberField}
            />
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            FOOD
            <select value={inputs.foodMode} onChange={update('foodMode')} className={selectField}>
              <option value="sample">Sample yearly food ({formatInr(Number(college.yearlyFoodInr) || 0)})</option>
              <option value="custom">Custom food budget (INR/yr)</option>
            </select>
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            CUSTOM FOOD (INR / YEAR)
            <input
              type="number" min="0" max="2000000" step="1000" inputMode="numeric"
              value={inputs.foodCustom} onChange={update('foodCustom')}
              disabled={inputs.foodMode !== 'custom'} className={numberField}
            />
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            VISA + FLIGHT ALLOWANCE (INR / YEAR)
            <input
              type="number" min="0" max="1000000" step="1000" inputMode="numeric"
              value={inputs.travel} onChange={update('travel')} className={numberField}
            />
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            INDIA PRIVATE LOW (INR, 6 YEARS) [ESTIMATED BENCHMARK]
            <input
              type="number" min="0" max="20000000" step="100000" inputMode="numeric"
              value={inputs.benchmarkLow} onChange={update('benchmarkLow')} className={numberField}
            />
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            INDIA PRIVATE HIGH (INR, 6 YEARS) [ESTIMATED BENCHMARK]
            <input
              type="number" min="0" max="20000000" step="100000" inputMode="numeric"
              value={inputs.benchmarkHigh} onChange={update('benchmarkHigh')} className={numberField}
            />
          </label>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Year by year, INR per year</CardTitle>
          <Badge variant="muted">CHART LOADS LAZY · RECHARTS</Badge>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<p className="font-mono text-xs text-ink">Loading chart…</p>}>
            <CostChart data={chartData} />
          </Suspense>
          <p className="mt-2 font-mono text-[11px] text-ink">
            India bars annualize the [ESTIMATED BENCHMARK] midpoint over 6 years for shape comparison only.
          </p>
        </CardContent>
      </Card>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Russia, six years [SAMPLE DATA]</CardTitle></CardHeader>
          <CardContent className="font-mono text-sm">
            <p className="text-3xl font-medium text-black">{formatInr(calc.totals.total)}</p>
            <p className="mt-2 text-xs text-ink">
              Tuition {formatInr(calc.totals.tuition)} · Housing {formatInr(calc.totals.hostel)} · Food {formatInr(calc.totals.food)} · Visa+flights {formatInr(calc.totals.travel)}
            </p>
            <p className="mt-2 text-xs text-ink">
              Tuition {calc.tuitionRubAnnual.toLocaleString('en-IN')} RUB/yr · Hostel {calc.hostelRubAnnual === null ? 'custom' : `${calc.hostelRubAnnual.toLocaleString('en-IN')} RUB/yr`}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>India private, six years [ESTIMATED BENCHMARK]</CardTitle></CardHeader>
          <CardContent className="font-mono text-sm">
            <p className="text-3xl font-medium text-black">
              {formatInr(benchmarkLow)} – {formatInr(benchmarkHigh)}
            </p>
            <p className="mt-2 text-xs text-ink">
              Editable range. Private-college totals vary by state, quota, and year; treat this band as a planning anchor, not an offer.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Share this exact quote</CardTitle>
          <Badge variant="muted">PARAMS ?c=&amp;h=&amp;hc=&amp;f=&amp;t= VALIDATED</Badge>
        </CardHeader>
        <CardContent className="grid gap-3">
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleCopy}>Copy quote link</Button>
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap border border-black bg-yellow px-5 py-2 font-mono text-sm font-medium text-black hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                Share quote with parents on WhatsApp
              </a>
            ) : null}
          </div>
          <label className="grid gap-1 font-mono text-xs text-ink">
            QUOTE URL (READ ONLY)
            <input ref={linkInputRef} readOnly value={quoteUrl} className={numberField} onFocus={(e) => e.target.select()} />
          </label>
          <p className="font-mono text-xs text-ink" role="status" aria-live="polite">{copyStatus}</p>
        </CardContent>
      </Card>
    </section>
  );
}
