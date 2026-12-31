import { Suspense, lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { buildWhatsAppPrefill } from '../../lib/sessionBrief.js';
import { captureUtmSource, createWhatsAppHandoff } from '../../lib/leadPipeline.js';
import { setUtmSource } from '../../lib/sessionBrief.js';

const QrCodeSvg = lazy(() => import('qrcode.react').then((m) => ({ default: m.QRCodeSVG })));

/**
 * "Scan on parent's phone" card: an inline QR of the pre-filled WhatsApp
 * inquiry URL, living inside the Admissions Desk column (never a floating
 * box over the hero). Ink-on-white so the code stays scannable.
 */
export default function QrHandoffCard() {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const [waUrl] = useState(() => {
    setUtmSource(captureUtmSource());
    return createWhatsAppHandoff(buildWhatsAppPrefill());
  });

  async function copyLink() {
    try {
      await window.navigator.clipboard.writeText(waUrl);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('fab.qrCardTitle')}</CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 justify-items-center gap-3" data-testid="qr-card">
        <div className="rounded-xl border border-editorial bg-white p-4">
          <Suspense fallback={<p className="font-mono text-xs text-ink">{t('fab.qrLoading')}</p>}>
            {waUrl ? <QrCodeSvg value={waUrl} size={168} fgColor="#111827" bgColor="#FFFFFF" level="M" /> : null}
          </Suspense>
        </div>
        <p className="max-w-[280px] text-center font-body text-sm text-ink">{t('fab.qrIntro')}</p>
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex min-h-[44px] items-center rounded-lg border border-editorial bg-white px-4 font-body text-sm font-medium text-black transition-colors duration-150 hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-deep"
        >
          {copied ? t('budget.copied') : t('budget.copy')}
        </button>
      </CardContent>
    </Card>
  );
}
