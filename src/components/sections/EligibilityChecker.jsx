import { useMemo, useState } from 'react';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { useColleges } from '../../hooks/useColleges.js';
import { CACHED_RUB_INR_RATE, formatInr, sixYearEstimate } from '../../lib/collegeMath.js';
import { celebrate } from '../../lib/celebrate.js';

const PDF_PATH = './assets/docs/checklist-2026.pdf';

const NEET_LABELS = { qualified: 'Qualified', appearing: 'Appearing', 'not-appeared': 'Not Appeared' };

/**
 * Basic four-step eligibility checker. A passing NMC baseline fires the
 * palette-restricted confetti burst; the checklist PDF download button is
 * testable end to end in Phase U1 (Web3Forms upgrade arrives in U4).
 */
export default function EligibilityChecker({ onPass }) {
  const { data: colleges } = useColleges();
  const [pcb, setPcb] = useState('');
  const [neet, setNeet] = useState('qualified');
  const [passport, setPassport] = useState('valid');
  const [budget, setBudget] = useState(3000000);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [pdfUnlocked, setPdfUnlocked] = useState(false);

  const matches = useMemo(() => (result
    ? colleges
        .map((college) => ({ college, estimate: sixYearEstimate(college) }))
        .filter((item) => item.estimate <= result.budget)
        .sort((a, b) => a.estimate - b.estimate)
    : []), [result, colleges]);

  function handleSubmit(event) {
    event.preventDefault();
    const pcbNumber = Number(pcb);
    if (!pcb || !Number.isFinite(pcbNumber) || pcbNumber < 0 || pcbNumber > 100) {
      setError('Enter a 12th PCB percentage between 0 and 100.');
      setResult(null);
      return;
    }
    setError('');
    const meetsPcb = pcbNumber >= 50;
    const meetsPcbReserved = pcbNumber >= 40;
    const neetQualified = neet === 'qualified';
    const passed = meetsPcb && neetQualified;
    setResult({ pcbNumber, meetsPcb, meetsPcbReserved, neetQualified, neetLabel: NEET_LABELS[neet], budget: Number(budget) || 0, passed });
    if (passed) {
      celebrate();
      onPass?.();
    }
  }

  function handleDownload() {
    setPdfUnlocked(true);
    celebrate();
  }

  return (
    <section id="eligibility" aria-labelledby="eligibility-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs tracking-widest">07 / NMC ELIGIBILITY CHECK</p>
        <h2 id="eligibility-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          Check the four basics first
        </h2>
        <p className="mt-2 max-w-2xl font-body font-light text-cream">
          For Indian students planning to practice in India, the NMC baseline is NEET-UG qualification plus 50% PCB aggregate (40% for reserved categories). No phone number is collected here.
        </p>
      </div>

      <Card className="mt-4">
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="grid gap-1 font-mono text-xs text-ink">
            01 / 12TH PCB PERCENTAGE
            <input
              type="number" min="0" max="100" step="0.5" inputMode="decimal" value={pcb}
              onChange={(event) => setPcb(event.target.value)} placeholder="e.g. 55"
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black"
            />
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            02 / NEET STATUS
            <select value={neet} onChange={(event) => setNeet(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black">
              <option value="qualified">Qualified</option>
              <option value="appearing">Appearing</option>
              <option value="not-appeared">Not Appeared</option>
            </select>
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            03 / PASSPORT STATUS
            <select value={passport} onChange={(event) => setPassport(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black">
              <option value="valid">Valid passport</option>
              <option value="applying">Applying</option>
              <option value="none">Not yet applied</option>
            </select>
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            04 / TARGET 6-YEAR BUDGET (INR)
            <input
              type="number" min="0" max="20000000" step="50000" inputMode="numeric" value={budget}
              onChange={(event) => setBudget(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black"
            />
          </label>
          <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-4">
            <Button onClick={handleSubmit}>Check eligibility</Button>
            <Button variant="outline" onClick={() => { setResult(null); setError(''); setPcb(''); }}>Clear</Button>
          </div>
        </CardContent>
      </Card>

      {error ? (
        <p className="mt-3 border border-editorial bg-white p-4 text-sm font-light">{error}</p>
      ) : null}

      {result ? (
        <Card className="mt-4">
          <CardHeader>
            <Badge variant={result.passed ? 'default' : 'ink'}>
              {result.passed ? 'NMC BASELINE MET' : 'NMC BASELINE NOT MET YET'}
            </Badge>
            <CardTitle>Your result</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm font-light">
            <p>
              PCB {result.pcbNumber}%: {result.meetsPcb
                ? 'meets the general-category threshold (50%).'
                : result.meetsPcbReserved
                  ? 'meets the reserved-category threshold (40%); the general threshold is 50%.'
                  : 'is below the 50% general and 40% reserved thresholds.'}
            </p>
            <p>
              NEET {result.neetLabel}: {result.neetQualified
                ? 'meets the NEET-UG requirement for returning to practice in India.'
                : 'NEET qualification is required before admission under the NMC baseline.'}
            </p>
            <p>
              {matches.length} of {colleges.length} [SAMPLE DATA] universities fit the {formatInr(result.budget)} budget at 1 RUB = {CACHED_RUB_INR_RATE.toFixed(2)} INR (CACHED ESTIMATE).
            </p>
            <ul className="grid gap-2">
              {matches.map(({ college, estimate }) => (
                <li key={college.id} className="flex flex-wrap items-center gap-2 border border-ink p-3">
                  <Badge variant="muted">[SAMPLE DATA]</Badge>
                  <span className="font-medium">{college.name}, {college.city}</span>
                  <span className="font-mono text-xs font-medium">{formatInr(estimate)} / 6 yrs</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={PDF_PATH}
                download="checklist-2026.pdf"
                onClick={handleDownload}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap border border-black bg-yellow px-5 py-2 font-mono text-sm font-medium text-black hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                {pdfUnlocked ? 'Download the 2026 checklist (PDF)' : 'Unlock + download the 2026 checklist (PDF)'}
              </a>
              <span className="font-mono text-xs text-ink">celebration honors reduced-motion settings</span>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </section>
  );
}
