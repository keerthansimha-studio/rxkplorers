import { Suspense, lazy, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Lock } from 'lucide-react';
import { Badge } from '../ui/Badge.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { ENV, isConfigured } from '../../config/env.js';

const CLERK_KEY_RE = /^pk_(test|live)_[A-Za-z0-9]{10,}$/;

const PortalAuth = lazy(() => import('../clerk/PortalAuth.jsx'));

const PREVIEW_DOCS = [
  'passport',
  'marksheets',
  'neet',
  'apostille',
  'medical',
  'budget'
];

function readReadinessFlags() {
  try {
    const raw = window.localStorage.getItem('rxkplorers:readiness');
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed) && parsed.length === PREVIEW_DOCS.length && parsed.every((v) => typeof v === 'boolean')) {
      return parsed;
    }
  } catch {
    // Fall through to defaults.
  }
  return new Array(PREVIEW_DOCS.length).fill(false);
}

/**
 * Student document-checklist portal preview. @clerk/clerk-react loads only
 * when VITE_CLERK_PUBLISHABLE_KEY is set (never with an empty key); the
 * dormant preview mirrors the readiness checklist stored on this device.
 */
export default function PortalSection() {
  const { t } = useTranslation();
  const [flags, setFlags] = useState(readReadinessFlags);
  const clerkReady = isConfigured(ENV.CLERK_PUBLISHABLE_KEY) && CLERK_KEY_RE.test(ENV.CLERK_PUBLISHABLE_KEY);

  useEffect(() => {
    function sync() {
      setFlags(readReadinessFlags());
    }
    window.addEventListener('storage', sync);
    window.addEventListener('rx:readiness', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('rx:readiness', sync);
    };
  }, []);

  const done = flags.filter(Boolean).length;
  const percent = Math.round((done / PREVIEW_DOCS.length) * 100);

  return (
    <section id="portal" aria-labelledby="portal-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs">{t('portal.kicker')}</p>
        <h2 id="portal-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('portal.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">{t('portal.intro')}</p>
      </div>

      <Card className="mt-4" data-testid="portal-card">
        <CardHeader>
          <CardTitle>{t('portal.cardTitle')}</CardTitle>
          <Badge variant={clerkReady ? 'default' : 'muted'}>
            {clerkReady ? t('portal.badgeActive') : t('portal.badgeDormant')}
          </Badge>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3">
          <p className="font-mono text-sm">{t('portal.progress', { done, total: PREVIEW_DOCS.length, percent })}</p>
          <div className="h-2.5 w-full border border-ink bg-white">
            <div className="h-full bg-yellow" style={{ width: `${percent}%` }} />
          </div>
          <ul className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {PREVIEW_DOCS.map((doc, index) => (
              <li key={doc}>
                {flags[index] ? '[x]' : '[ ]'} {t(`portal.docs.${doc}`)}
              </li>
            ))}
          </ul>
          {clerkReady ? (
            <Suspense fallback={<p className="font-mono text-xs text-ink">{t('portal.loading')}</p>}>
              <PortalAuth publishableKey={ENV.CLERK_PUBLISHABLE_KEY} />
            </Suspense>
          ) : (
            <p className="flex items-center gap-2 font-mono text-xs font-medium text-ink">
              <Lock size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
              {t('portal.dormantNote')}
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
