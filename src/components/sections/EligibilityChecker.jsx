import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { useColleges } from '../../hooks/useColleges.js';
import { CACHED_RUB_INR_RATE, formatInr, sixYearEstimate } from '../../lib/collegeMath.js';
import { celebrate } from '../../lib/celebrate.js';
import { setEligibilitySummary } from '../../lib/sessionBrief.js';

const PDF_PATH = './assets/docs/checklist-2026.pdf';

const NEET_LABELS = { qualified: 'Qualified', appearing: 'Appearing', 'not-appeared': 'Not Appeared' };

/**
 * Basic four-step eligibility checker. A passing NMC baseline fires the
 * palette-restricted confetti burst; the checklist PDF download button is
 * testable end to end in Phase U1 (Web3Forms upgrade arrives in U4).
 */
export default function EligibilityChecker({ onPass }) {
  const { t } = useTranslation();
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

  useEffect(() => {
    if (!result) return;
    setEligibilitySummary(result.passed
      ? `NMC baseline met at PCB ${result.pcbNumber}%, NEET ${result.neetLabel}`
      : `NMC baseline pending at PCB ${result.pcbNumber}%, NEET ${result.neetLabel}`);
  }, [result]);

  function handleSubmit(event) {
    event.preventDefault();
    const pcbNumber = Number(pcb);
    if (!pcb || !Number.isFinite(pcbNumber) || pcbNumber < 0 || pcbNumber > 100) {
      setError(t('eligibility.errorPcb'));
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
    <section id="eligibility" aria-labelledby="eligibility-title" className="pt-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs">{t('eligibility.kicker')}</p>
        <h2 id="eligibility-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('eligibility.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">
          {t('eligibility.intro')}
        </p>
        <a
          href="https://www.nmc.org.in/"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="nmc-link-eligibility"
          className="mt-3 inline-flex min-h-[44px] items-center gap-2 border border-yellow bg-night px-4 font-mono text-xs font-medium text-yellow hover:bg-night-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow"
        >
          {t('nmc.linkEligibility')}
        </a>
      </div>

      <Card className="mt-4">
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {t('eligibility.pcb')}
            <input
              type="number" min="0" max="100" step="0.5" inputMode="decimal" value={pcb}
              onChange={(event) => setPcb(event.target.value)} placeholder="e.g. 55"
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black"
            />
          </label>
          <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {t('eligibility.neet')}
            <select value={neet} onChange={(event) => setNeet(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black">
              <option value="qualified">{t('eligibility.qualified')}</option>
              <option value="appearing">{t('eligibility.appearing')}</option>
              <option value="not-appeared">{t('eligibility.notAppeared')}</option>
            </select>
          </label>
          <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {t('eligibility.passport')}
            <select value={passport} onChange={(event) => setPassport(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black">
              <option value="valid">{t('eligibility.validPassport')}</option>
              <option value="applying">{t('eligibility.applying')}</option>
              <option value="none">{t('eligibility.notYet')}</option>
            </select>
          </label>
          <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {t('eligibility.budget')}
            <input
              type="number" min="0" max="20000000" step="50000" inputMode="numeric" value={budget}
              onChange={(event) => setBudget(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black"
            />
          </label>
          <div className="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-4">
            <Button onClick={handleSubmit}>{t('eligibility.check')}</Button>
            <Button variant="outline" onClick={() => { setResult(null); setError(''); setPcb(''); }}>{t('eligibility.clear')}</Button>
          </div>
        </CardContent>
      </Card>

      {error ? (
        <p className="mt-3 border border-editorial bg-white p-4 text-sm">{error}</p>
      ) : null}

      {result ? (
        <Card className="mt-4">
          <CardHeader>
            <Badge variant={result.passed ? 'default' : 'ink'}>
              {result.passed ? t('eligibility.passed') : t('eligibility.notPassed')}
            </Badge>
            <CardTitle>{t('eligibility.resultTitle')}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 text-sm">
            <p>
              {result.meetsPcb
                ? t('eligibility.pcbMeet', { pcb: result.pcbNumber })
                : result.meetsPcbReserved
                  ? t('eligibility.pcbReserved', { pcb: result.pcbNumber })
                  : t('eligibility.pcbBelow', { pcb: result.pcbNumber })}
            </p>
            <p>
              {result.neetQualified
                ? t('eligibility.neetMeet', { label: result.neetLabel })
                : t('eligibility.neetMiss', { label: result.neetLabel })}
            </p>
            <p>
              {t('eligibility.matches', {
                count: matches.length,
                total: colleges.length,
                budget: formatInr(result.budget),
                rate: `1 RUB = ${CACHED_RUB_INR_RATE.toFixed(2)} INR (CACHED ESTIMATE)`
              })}
            </p>
            <ul className="grid grid-cols-1 gap-2">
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
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-yellow px-5 py-2 font-body text-sm font-medium text-night transition-colors duration-150 hover:bg-[#d97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-deep"
              >
                {pdfUnlocked ? t('eligibility.pdfUnlocked') : t('eligibility.unlockPdf')}
              </a>
              <span className="font-mono text-xs text-ink">{t('eligibility.reducedNote')}</span>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </section>
  );
}
