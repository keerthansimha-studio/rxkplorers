import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { useTranslation } from 'react-i18next';

const STORAGE_KEY = 'rxkplorers:readiness';

const ITEMS = [
  {
    id: 'passport',
    label: 'Valid Passport',
    guidance: 'Passport validity should cover the full course period; renew early if validity is short.'
  },
  {
    id: 'marksheets',
    label: '10th/12th Marksheets & PCB %',
    guidance: 'Keep originals and two printed sets. The NMC baseline expects 50% PCB aggregate, 40% for reserved categories.'
  },
  {
    id: 'neet',
    label: 'NEET Status',
    guidance: 'NEET-UG qualification is the NMC baseline for Indian students who plan to practice in India.'
  },
  {
    id: 'apostille',
    label: 'MEA apostille prep',
    guidance: 'Attest documents at the state level first, then apostille through the MEA chain; keep two sets.'
  },
  {
    id: 'medical',
    label: 'Medical/HIV test prep',
    guidance: 'Universities and the visa file commonly request recent medical and HIV test reports.'
  },
  {
    id: 'budget',
    label: '6-Year Budget Plan',
    guidance: 'Run the budget calculator and keep the printed fee sheet with your file.'
  }
];

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.length === ITEMS.length && parsed.every((v) => typeof v === 'boolean')) {
      return parsed;
    }
  } catch {
    // Fall through to the default state.
  }
  return new Array(ITEMS.length).fill(false);
}

/** Document readiness tracker persisted device-side in localStorage. */
export default function ReadinessTracker() {
  const { t } = useTranslation();
  const [flags, setFlags] = useState(loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(flags));
    } catch {
      // Private browsing or quota errors keep in-memory state only.
    }
    try {
      window.dispatchEvent(new Event('rx:readiness'));
    } catch {
      // Non-DOM contexts skip the portal sync ping.
    }
  }, [flags]);

  const done = flags.filter(Boolean).length;
  const percent = Math.round((done / ITEMS.length) * 100);

  return (
    <section id="readiness" aria-labelledby="readiness-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs">{t('readiness.kicker')}</p>
        <h2 id="readiness-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('readiness.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">
          {t('readiness.intro')}
        </p>
      </div>
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>
            <span className="font-mono text-base">{t('readiness.counter', { done, total: ITEMS.length, percent })}</span>
          </CardTitle>
          <div className="mt-2 h-2.5 w-full border border-ink bg-white">
            <div className="h-full bg-yellow" style={{ width: `${percent}%` }} />
          </div>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-1 gap-3">
            {ITEMS.map((item, index) => (
              <li key={item.id} className="border border-editorial p-3">
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={flags[index]}
                    onChange={(event) => {
                      const next = [...flags];
                      next[index] = event.target.checked;
                      setFlags(next);
                    }}
                    className="h-5 w-5 accent-black"
                  />
                  <span className="font-display text-base font-bold">{item.label}</span>
                </label>
                <p className="mt-1 text-sm text-ink">{item.guidance}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </section>
  );
}
