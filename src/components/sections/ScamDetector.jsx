import { useJsonData } from '../../hooks/useJsonData.js';
import { Badge } from '../ui/Badge.jsx';
import { useTranslation } from 'react-i18next';
import { FlagTriangleRight } from 'lucide-react';

const FALLBACK_SCAMS = [
  {
    id: 'guaranteed-seat',
    title: 'Guaranteed seat without NEET',
    category: 'ADMISSION TRAP',
    warning: 'No legitimate Russian government university can promise a seat without NEET qualification.',
    checks: ['Refuse any offer that calls NEET optional', 'Verify the claim on nmc.org.in']
  },
  {
    id: 'bilingual-medium',
    title: 'Fake bilingual promises and 3+3 medium splits',
    category: 'MEDIUM TRAP',
    warning: 'Ask for the medium of instruction for every year in writing before paying.',
    checks: ['Official medium-of-instruction letter', 'Language used in clinical wards and exams']
  },
  {
    id: 'scholarship-claims',
    title: 'Fake full government scholarship claims',
    category: 'SCHOLARSHIP TRAP',
    warning: 'Verify scholarship offers against the university or government domain before transferring money.',
    checks: ['Official scholarship notice', 'Receipts in the university name']
  },
  {
    id: 'hostel-hike',
    title: 'Hidden tuition and hostel multipliers',
    category: 'FEE TRAP',
    warning: 'Request the published tuition and hostel tariff for all six years.',
    checks: ['Year-wise hostel fee sheet', 'Written tariff rules']
  }
];

/**
 * Scam and trap audit table fed by public/data/scamTraps.json with an
 * offline fallback. Structured rows (not repeated cards): flag icon, trap
 * name, what to check, and an official nmc.org.in verification link.
 * JSON strings render as React text nodes only.
 */
export default function ScamDetector() {
  const { t } = useTranslation();
  const { data: traps, source } = useJsonData('./data/scamTraps.json', FALLBACK_SCAMS);

  return (
    <section id="safety" aria-labelledby="safety-title" className="py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs text-herotext-2">{t('scam.kicker')}</p>
        <h2 id="safety-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('scam.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">
          {t('scam.intro')}
        </p>
        <a
          href="https://www.nmc.org.in/"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="nmc-link-safety"
          className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-yellow/40 bg-white/8 px-4 font-body text-sm font-medium text-yellow transition-colors duration-150 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow"
        >
          {t('nmc.linkSafety')}
        </a>
      </div>

      <div className="mt-4 rounded-xl border border-editorial bg-white" data-testid="scam-audit-table">
        {traps.map((trap, index) => (
          <div
            key={trap.id}
            className={`flex flex-col gap-2 p-5 ${index > 0 ? 'border-t border-editorial' : ''}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <FlagTriangleRight size={18} strokeWidth={1.5} className="shrink-0 text-crimson" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-black">{trap.title}</h3>
              <Badge variant="default">{trap.category ? trap.category.charAt(0) + trap.category.slice(1).toLowerCase() : 'Warning'}</Badge>
            </div>
            <p className="text-sm text-ink">{trap.warning}</p>
            <div>
              <p className="font-mono text-[10px] text-muted">{t('scam.checkLabel')}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-black">
                {(trap.checks || []).map((check) => (
                  <li key={check}>{check}</li>
                ))}
              </ul>
            </div>
            <a
              href="https://www.nmc.org.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 font-body text-sm font-medium text-accent-deep underline underline-offset-4 transition-colors duration-150 hover:text-[#92400E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-deep"
            >
              {t('nmc.linkSafety')}
            </a>
          </div>
        ))}
      </div>
      {source === 'fallback' ? (
        <p className="mt-3 font-mono text-xs text-ink">
          {t('scam.offline')}
        </p>
      ) : null}
    </section>
  );
}
