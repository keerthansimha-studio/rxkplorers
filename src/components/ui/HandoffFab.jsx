import { Suspense, lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MessageCircle, QrCode } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './Dialog.jsx';
import { buildWhatsAppPrefill } from '../../lib/sessionBrief.js';
import { captureUtmSource } from '../../lib/leadPipeline.js';
import { setUtmSource } from '../../lib/sessionBrief.js';
import { createWhatsAppHandoff } from '../../lib/leadPipeline.js';

const QrCodeSvg = lazy(() => import('qrcode.react').then((m) => ({ default: m.QRCodeSVG })));

/**
 * Floating WhatsApp click-to-chat with the active UTM and the session brief,
 * plus a desktop QR handoff modal (ink on white, scannable wa.me URL).
 */
export default function HandoffFab() {
  const { t } = useTranslation();
  const [qrOpen, setQrOpen] = useState(false);
  // Capture at first render so the handoff link always carries the UTM tag.
  const [waUrl] = useState(() => {
    setUtmSource(captureUtmSource());
    return createWhatsAppHandoff(buildWhatsAppPrefill());
  });

  return (
    <>
      <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2">
        {waUrl ? (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('fab.whatsappAria')}
            data-testid="wa-fab"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-yellow px-4 font-body text-sm font-medium text-night transition-colors duration-150 hover:bg-[#d97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-deep"
          >
            <MessageCircle size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
            {t('fab.whatsapp')}
          </a>
        ) : null}
        <button
          type="button"
          onClick={() => setQrOpen(true)}
          aria-label={t('fab.qrAria')}
          data-testid="qr-fab"
          className="inline-flex min-h-[44px] items-center gap-2 border border-editorial bg-white px-4 font-mono text-xs font-medium text-black shadow-[0_2px_10px_rgba(11,17,30,0.10)] hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          <QrCode size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
          {t('fab.qr')}
        </button>
      </div>

      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent closeLabel={t('fab.close')}>
          <DialogTitle>{t('fab.qrTitle')}</DialogTitle>
          <DialogDescription>{t('fab.qrIntro')}</DialogDescription>
          <div className="mt-4 grid grid-cols-1 place-items-center border border-editorial bg-white p-5" data-testid="qr-card">
            <Suspense fallback={<p className="font-mono text-xs text-ink">{t('fab.qrLoading')}</p>}>
              {waUrl ? <QrCodeSvg value={waUrl} size={196} fgColor="#0B111E" bgColor="#FFFFFF" level="M" /> : null}
            </Suspense>
            <p className="mt-3 max-w-[240px] break-all font-mono text-[10px] text-ink">{waUrl.slice(0, 120)}…</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
