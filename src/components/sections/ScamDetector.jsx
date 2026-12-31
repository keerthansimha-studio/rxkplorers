import { useJsonData } from '../../hooks/useJsonData.js';
import { Badge } from '../ui/Badge.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { useTranslation } from 'react-i18next';

const FALLBACK_SCAMS = [
  {
    id: 'bilingual-medium', title: 'Bilingual and 3+3 medium promises', category: 'MEDIUM TRAP',
    warning: 'Ask for the medium of instruction for every year in writing before paying.',
    checks: ['Official medium-of-instruction letter', 'Language used in clinical wards and exams']
  },
  {
    id: 'scholarship-claims', title: 'Fake full government scholarship claims', category: 'SCHOLARSHIP TRAP',
    warning: 'Verify scholarship offers against the university or government domain before transferring money.',
    checks: ['Official scholarship notice', 'Receipts in the university name']
  },
  {
    id: 'hostel-hike', title: 'Second-year hostel fee hikes', category: 'FEE TRAP',
    warning: 'Request the published hostel tariff for all six years.',
    checks: ['Year-wise hostel fee sheet', 'Written tariff rules']
  }
];

/**
 * Scam and trap detector fed by public/data/scamTraps.json with an offline
 * fallback. JSON strings render as React text nodes only.
 */
export default function ScamDetector() {
  const { t } = useTranslation();
  const { data: traps, source } = useJsonData('./data/scamTraps.json', FALLBACK_SCAMS);

  return (
    <section id="safety" aria-labelledby="safety-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs">{t('scam.kicker')}</p>
        <h2 id="safety-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          {t('scam.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-cream">
          {t('scam.intro')}
        </p>
        <a
          href="https://www.nmc.org.in/"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="nmc-link-safety"
          className="mt-3 inline-flex min-h-[44px] items-center gap-2 border border-yellow bg-black px-4 font-mono text-xs font-medium text-yellow hover:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow"
        >
          {t('nmc.linkSafety')}
        </a>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {traps.map((trap) => (
          <Card key={trap.id} className="flex flex-col gap-3">
            <CardHeader>
              <Badge variant="default">{trap.category ? trap.category.charAt(0) + trap.category.slice(1).toLowerCase() : 'Warning'}</Badge>
              <CardTitle>{trap.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <p>{trap.warning}</p>
              <p className="mt-3 font-mono text-[10px] text-ink">{t('scam.checkLabel')}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {(trap.checks || []).map((check) => (
                  <li key={check}>{check}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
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
