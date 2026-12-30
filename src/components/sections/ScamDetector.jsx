import { useJsonData } from '../../hooks/useJsonData.js';
import { Badge } from '../ui/Badge.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';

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
  const { data: traps, source } = useJsonData('./data/scamTraps.json', FALLBACK_SCAMS);

  return (
    <section id="safety" aria-labelledby="safety-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs tracking-widest">08 / SCAM &amp; TRAP DETECTOR</p>
        <h2 id="safety-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          Check the offer before paying
        </h2>
        <p className="mt-2 max-w-2xl font-body font-light text-cream">
          Common traps in Russian MBBS admissions, each with the exact checks to run.
        </p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {traps.map((trap) => (
          <Card key={trap.id} className="flex flex-col gap-3">
            <CardHeader>
              <Badge variant="default">{trap.category || 'WARNING'}</Badge>
              <CardTitle>{trap.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm font-light">
              <p>{trap.warning}</p>
              <p className="mt-3 font-mono text-[10px] tracking-widest text-ink">WHAT TO CHECK</p>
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
          Offline mode: showing the built-in warning set. Connect once to load the full list.
        </p>
      ) : null}
    </section>
  );
}
