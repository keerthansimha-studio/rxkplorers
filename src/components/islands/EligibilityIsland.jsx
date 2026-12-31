import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { useColleges } from '../../hooks/useColleges.js';
import { useFxRate } from '../../hooks/useFxRate.js';
import { formatInr } from '../../lib/collegeMath.js';
import { celebrate } from '../../lib/celebrate.js';
import { setEligibilitySummary } from '../../lib/sessionBrief.js';
import { ENV } from '../../config/env.js';

const READINESS_KEY = 'rxkplorers:readiness';
const TRAP_ORDER = [
  'guaranteed-seat', 'bilingual-medium', 'scholarship-claims',
  'hostel-hike', 'nmc-status', 'bundled-receipts'
];

const field =
  'min-h-[44px] w-full rounded-[12px] border border-hairline bg-white px-3 font-mono text-[13px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]';

function ProgressRing({ percent, label }) {
  const size = 96;
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);
  return (
    <svg width={size} height={size} role="img" aria-label={label} data-testid="readiness-ring">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#E8E8E3" strokeWidth={stroke} />
      <circle
        cx={size / 2} cy={size / 2} r={radius}
        fill="none"
        stroke={percent === 100 ? '#C4F041' : '#1C1C1A'}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: 'stroke-dashoffset 300ms cubic-bezier(0.22,1,0.36,1)' }}
      />
      <text x="50%" y="54%" textAnchor="middle" fontSize="19" fontWeight="700" fill="#1C1C1A" fontFamily="Schibsted Grotesk Variable, sans-serif">
        {percent}%
      </text>
    </svg>
  );
}

function TrapRow({ trap, index, open, onToggle, t }) {
  return (
    <div className="border-b border-hairline last:border-b-0" data-testid={`trap-row-${index}`}>
      <h4 className="font-display">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`trap-p-${index}`}
          onClick={onToggle}
          data-testid={`trap-btn-${index}`}
          className="flex w-full items-center justify-between gap-4 py-4 text-left text-[16px] font-medium leading-snug text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
        >
          <span className="flex items-baseline gap-3">
            <span className="font-mono text-[12px] text-ink-soft">{String(index + 1).padStart(2, '0')}</span>
            {trap.title}
          </span>
          <span
            aria-hidden="true"
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border border-hairline bg-white transition-transform duration-200 ${open ? 'rotate-180 border-ink' : ''}`}
          >
            <ChevronDown size={16} strokeWidth={1.5} className="text-ink" />
          </span>
        </button>
      </h4>
      <div id={`trap-p-${index}`} className={`m8-panel ${open ? 'is-open' : ''}`} data-testid={`trap-panel-${index}`}>
        <div className="m8-panel-clip">
          <div className="pb-4 pl-8">
            <p className="mono-micro">{t('islands.eligibility.trapCheckLabel', '')}</p>
            <ul className="mt-2 space-y-1.5">
              {(trap.checks || []).map((check) => (
                <li key={check} className="flex items-start gap-2 text-[14px] leading-snug text-ink-soft">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[2px] bg-coral" aria-hidden="true" />
                  {check}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * #eligibility island: the 4-field NMC baseline checker, the six-trap audit,
 * the five-step roadmap and the device-local readiness checklist. Every
 * verdict is honest: lime chip only when the real rule passes, sky chip
 * otherwise, nmc.org.in always one click away.
 */
export default function EligibilityIsland() {
  const { t } = useTranslation();
  const { data: colleges } = useColleges();
  const fx = useFxRate();

  const [pcb, setPcb] = useState('');
  const [neet, setNeet] = useState('');
  const [passport, setPassport] = useState('');
  const [budget, setBudget] = useState('');
  const [checked, setChecked] = useState(false);

  const traps = t('islands.traps.list', { returnObjects: true });
  const trapList = Array.isArray(traps) ? traps : [];
  const steps = t('islands.roadmap.list', { returnObjects: true });
  const stepList = Array.isArray(steps) ? steps : [];
  const checklistItems = t('islands.checklist.items', { returnObjects: true });
  const checklist = Array.isArray(checklistItems) ? checklistItems : [];

  const [openTrap, setOpenTrap] = useState(0);
  const [openStep, setOpenStep] = useState(0);

  const [flags, setFlags] = useState(() => {
    try {
      const raw = window.localStorage.getItem(READINESS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return (Array.isArray(checklistItems) ? checklistItems : checklist).some
        ? parsed && typeof parsed === 'object' ? parsed : {}
        : {};
    } catch {
      return {};
    }
  });

  function toggleItem(index) {
    setFlags((prev) => {
      const next = { ...prev, [index]: !prev[index] };
      try {
        window.localStorage.setItem(READINESS_KEY, JSON.stringify(next));
      } catch {
        // Private browsing: the tick lives for this session only.
      }
      return next;
    });
  }

  const done = checklist.reduce((sum, _item, i) => sum + (flags[i] ? 1 : 0), 0);
  const percent = checklist.length ? Math.round((done / checklist.length) * 100) : 0;

  const result = useMemo(() => {
    const pcbNumber = Math.min(100, Math.max(0, Number(pcb) || 0));
    const reserved = pcbNumber >= 40;
    const meetsPcb = pcbNumber >= 50;
    const neetQualified = neet === 'qualified';
    const passportOk = passport === 'valid';
    const budgetValue = Math.min(20000000, Math.max(0, Number(budget) || 0));
    const passed = meetsPcb && neetQualified;
    const ready = passed && passportOk && budgetValue > 0;
    return { pcbNumber, meetsPcb, reserved, neetQualified, passportOk, budgetValue, passed, ready };
  }, [pcb, neet, passport, budget]);

  function handleCheck() {
    setChecked(true);
    setEligibilitySummary(`PCB ${result.pcbNumber}%, NEET ${result.neetQualified ? 'qualified' : 'pending'}`);
    if (result.passed) celebrate();
  }

  const fittingColleges = colleges.filter(
    (c) => result.budgetValue > 0 && c.annualTuitionRub * fx.rate * 6 <= result.budgetValue
  );

  return (
    <section id="eligibility" aria-labelledby="eligibility-title" className="scroll-mt-24 py-16 lg:py-24" data-testid="eligibility-island">
      <div className="mx-auto max-w-6xl px-5">
        <p className="script-eyebrow">{t('islands.eligibility.eyebrow', '')}</p>
        <h2
          id="eligibility-title"
          className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-ink"
        >
          {t('islands.eligibility.title', '')}
        </h2>
        <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-ink-soft">{t('islands.eligibility.intro', '')}</p>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Checker */}
          <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8 lg:col-span-5 lg:self-start" data-testid="eligibility-checker">
            <p className="mono-micro">{t('islands.eligibility.checkTitle', '')}</p>
            <div className="mt-4 grid grid-cols-1 gap-4">
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('eligibility.pcb', '')}
                <input
                  type="number" min="0" max="100" inputMode="numeric"
                  value={pcb} onChange={(e) => setPcb(e.target.value)}
                  className={field} data-testid="eligibility-pcb"
                />
              </label>
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('eligibility.neet', '')}
                <select value={neet} onChange={(e) => setNeet(e.target.value)} className={field} data-testid="eligibility-neet">
                  <option value="">—</option>
                  <option value="qualified">{t('eligibility.qualified', '')}</option>
                  <option value="appearing">{t('eligibility.appearing', '')}</option>
                  <option value="not">{t('eligibility.notAppeared', '')}</option>
                </select>
              </label>
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('eligibility.passport', '')}
                <select value={passport} onChange={(e) => setPassport(e.target.value)} className={field}>
                  <option value="">—</option>
                  <option value="valid">{t('eligibility.validPassport', '')}</option>
                  <option value="applying">{t('eligibility.applying', '')}</option>
                </select>
              </label>
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('eligibility.budget', '')}
                <input
                  type="number" min="0" max="20000000" step="50000" inputMode="numeric"
                  value={budget} onChange={(e) => setBudget(e.target.value)}
                  className={field} data-testid="eligibility-budget"
                />
              </label>
              <button
                type="button"
                onClick={handleCheck}
                data-testid="eligibility-check"
                className="mt-1 inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-6 text-[14px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:bg-[#2A2A26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
              >
                {t('eligibility.check', '')}
              </button>
            </div>

            {checked && (
              <div className="mt-5" data-testid="eligibility-result">
                <p
                  role="status"
                  aria-live="polite"
                  className={`inline-block rounded-full px-4 py-2 font-display text-[15px] font-semibold ${
                    result.passed ? 'bg-lime text-ink' : 'bg-sky text-ink'
                  }`}
                  data-testid="eligibility-chip"
                >
                  {result.passed ? t('islands.eligibility.chipPass', '') : t('islands.eligibility.chipPending', '')}
                </p>
                <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{t('islands.eligibility.pcbRule', '')}</p>
                <a
                  href="https://www.nmc.org.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="nmc-link"
                  className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-medium text-ink underline decoration-[rgba(28,28,26,0.35)] underline-offset-4 transition-colors duration-150 hover:decoration-[#1C1C1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
                >
                  {t('islands.eligibility.verifyLine', '')}
                  <ExternalLink size={16} strokeWidth={1.5} aria-hidden="true" />
                </a>
                {result.budgetValue > 0 && (
                  <p className="mt-3 text-[13px] leading-relaxed text-ink" data-testid="eligibility-universities">
                    {fittingColleges.length
                      ? t('islands.eligibility.univNote', '') + ': ' + fittingColleges.map((c) => c.city).join(', ')
                      : t('islands.eligibility.univEmpty', '')}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Traps audit */}
          <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8 lg:col-span-7" data-testid="trap-audit">
            <p className="mono-micro">{t('islands.eligibility.trapsTitle', '')}</p>
            <p className="mt-2 text-[15px] text-ink-soft">{t('islands.eligibility.trapsIntro', '')}</p>
            <div className="mt-4">
              {trapList.map((trap, i) => (
                <TrapRow
                  key={trap.title}
                  trap={trap}
                  index={i}
                  open={openTrap === i}
                  onToggle={() => setOpenTrap((prev) => (prev === i ? null : i))}
                  t={t}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Roadmap + readiness */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8 lg:col-span-7" data-testid="roadmap-island">
            <p className="mono-micro">{t('islands.eligibility.roadmapTitle', '')}</p>
            <ol className="mt-4 grid grid-cols-1">
              {stepList.map((step, i) => (
                <li key={step.title} className="relative border-l-2 border-hairline pl-6 pb-5 last:pb-0" data-testid={`roadmap-step-${i}`}>
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[13px] top-0 grid h-6 w-6 place-items-center rounded-full border font-mono text-[11px] ${
                      i <= openStep ? 'border-ink bg-ink text-[#F4F3EF]' : 'border-hairline bg-white text-ink-soft'
                    }`}
                  >
                    {i + 1}
                  </span>
                  <button
                    type="button"
                    aria-expanded={openStep === i}
                    aria-controls={`step-p-${i}`}
                    onClick={() => setOpenStep((prev) => (prev === i ? null : i))}
                    className="text-left text-[16px] font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
                    data-testid={`roadmap-btn-${i}`}
                  >
                    {step.title}
                  </button>
                  <div id={`step-p-${i}`} className={`m8-panel ${openStep === i ? 'is-open' : ''}`}>
                    <div className="m8-panel-clip">
                      <div className="flex flex-wrap gap-2 pt-2">
                        {(step.docs || []).map((doc) => (
                          <span key={doc} className="rounded-full border border-hairline bg-white px-3 py-1 text-[12px] font-medium text-ink">
                            {doc}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8 lg:col-span-5 lg:self-start" data-testid="readiness-island">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="mono-micro">{t('islands.eligibility.readinessTitle', '')}</p>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-soft">{t('islands.eligibility.readinessIntro', '')}</p>
              </div>
              <ProgressRing percent={percent} label={t('islands.eligibility.ringLabel', { percent })} />
            </div>
            <p className="mt-2 font-display text-[16px] font-semibold text-ink" data-testid="readiness-count">
              {t('islands.checklist.of', { done, total: checklist.length, percent })}
            </p>
            <div className="mt-3">
              {checklist.map((item, i) => (
                <label key={item.label} className="flex min-h-[44px] cursor-pointer items-start gap-3 border-b border-hairline py-3 last:border-b-0" data-testid={`checklist-item-${i}`}>
                  <input
                    type="checkbox"
                    checked={Boolean(flags[i])}
                    onChange={() => toggleItem(i)}
                    data-testid={`checklist-box-${i}`}
                    className="mt-0.5 h-5 w-5 shrink-0 rounded-[6px] accent-[#1C1C1A]"
                  />
                  <span>
                    <span className="block text-[14px] font-medium text-ink">{item.label}</span>
                    <span className="block text-[12px] leading-snug text-ink-soft">{item.guidance}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Env-gated Tally container */}
        {ENV.TALLY_FORM_ID && (
          <div className="card-paper mt-6 overflow-hidden rounded-[16px] border border-hairline" data-testid="tally-slot">
            <div className="p-6 sm:p-8">
              <p className="mono-micro">{t('tally.title', '')}</p>
              <p className="mt-2 text-[15px] text-ink-soft">{t('tally.intro', '')}</p>
            </div>
            <iframe
              src={`https://tally.so/embed/${encodeURIComponent(ENV.TALLY_FORM_ID)}`}
              title={t('tally.title', '')}
              className="h-[520px] w-full border-0"
              loading="lazy"
            />
          </div>
        )}
      </div>
    </section>
  );
}
