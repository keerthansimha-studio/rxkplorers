import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarClock } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../ui/Dialog.jsx';
import { ENV, isConfigured } from '../../config/env.js';

const CAL_URL_RE = /^https:\/\/cal\.com\/[A-Za-z0-9_-]{1,64}(\/[A-Za-z0-9_-]{1,64})*$/;

/**
 * Cal.com counseling booking. The iframe only ever mounts with a validated
 * https://cal.com/... link; otherwise a clean slot card renders.
 */
export default function BookingSection() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const calLink = isConfigured(ENV.CAL_LINK) && CAL_URL_RE.test(ENV.CAL_LINK) ? ENV.CAL_LINK : '';

  const embedSrc = useMemo(() => (calLink ? `${calLink}?embed=true` : ''), [calLink]);

  return (
    <section id="booking" aria-labelledby="booking-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs">{t('booking.kicker')}</p>
        <h2 id="booking-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('booking.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">{t('booking.intro')}</p>
      </div>
      <Card className="mt-4">
        <CardHeader><CardTitle>{t('booking.cardTitle')}</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-1 gap-3">
          <p className="text-sm">{t('booking.cardIntro')}</p>
          <Button onClick={() => setOpen(true)}>
            <CalendarClock size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
            {t('booking.cta')}
          </Button>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[44rem]" closeLabel={t('booking.close')}>
          <DialogTitle>{t('booking.modalTitle')}</DialogTitle>
          <DialogDescription>{t('booking.modalIntro')}</DialogDescription>
          <div className="mt-4" data-testid="booking-modal" data-lenis-prevent>
            {embedSrc ? (
              <iframe
                src={embedSrc}
                title={t('booking.modalTitle')}
                loading="lazy"
                className="h-[560px] w-full border border-editorial bg-white"
              />
            ) : (
              <div className="border border-dashed border-editorial bg-cream p-6 text-center">
                <p className="font-mono text-xs font-medium text-ink">{t('booking.slot')}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
