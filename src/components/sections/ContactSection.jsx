import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, MessageCircle, Send } from 'lucide-react';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../ui/Dialog.jsx';
import {
  HONEYPOT_NAME,
  PDF_CHECKLIST_PATH,
  SUBMIT_COOLDOWN_MS,
  captureUtmSource,
  createWhatsAppHandoff,
  markSubmitTime,
  normalizeIndianMobile,
  secondsLeftInCooldown,
  submitLead
} from '../../lib/leadPipeline.js';
import { buildWhatsAppPrefill, getUtmSource, getSessionBrief, setUtmSource } from '../../lib/sessionBrief.js';
import { sanitizeText } from '../../lib/quote.js';
import { celebrate } from '../../lib/celebrate.js';

const fieldClass =
  'min-h-[44px] w-full border border-editorial bg-white px-3 font-mono text-sm text-black';

/**
 * Contact & counseling form plus the Parent Guide PDF popup. The pipeline is
 * identical to V1 Sprint 4: ?src= capture, strict mobile validation, a hidden
 * honeypot, a 30-second cooldown, and best-effort delivery that never blocks
 * the user. The PDF and the WhatsApp handoff work with zero configuration.
 */
export default function ContactSection() {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    // App captured ?src= at module load; only refresh it if still present.
    const utm = captureUtmSource();
    if (utm) setUtmSource(utm);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = window.setInterval(() => setCooldown(secondsLeftInCooldown()), 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const waHandoff = useMemo(() => createWhatsAppHandoff(buildWhatsAppPrefill()), []);

  async function handleSubmit(event) {
    event.preventDefault();
    // Honeypot: bots fill it, humans never see it. Silently accept and stop.
    if (honeypot) {
      setStatus(t('contact.honeypotNote'));
      setError('');
      return;
    }
    if (!name.trim()) {
      setError(t('contact.errorName'));
      return;
    }
    const normalized = normalizeIndianMobile(mobile);
    if (!normalized) {
      setError(t('contact.errorMobile'));
      return;
    }
    if (!consent) {
      setError(t('contact.errorConsent'));
      return;
    }
    const remaining = secondsLeftInCooldown();
    if (remaining > 0) {
      setError(t('contact.errorCooldown', { seconds: remaining }));
      return;
    }
    setError('');
    markSubmitTime();
    setCooldown(Math.round(SUBMIT_COOLDOWN_MS / 1000));
    const brief = getSessionBrief();
    const delivery = await submitLead(
      { name: sanitizeText(name, 80), mobile: normalized, message: sanitizeText(message, 500) },
      getUtmSource(),
      brief.budgetSummary,
      brief.eligibilitySummary
    );
    setStatus(t(`contact.delivery.${delivery}`));
    celebrate();
  }

  async function handleGuideSubmit(event) {
    event.preventDefault();
    if (honeypot) return;
    const normalized = normalizeIndianMobile(mobile);
    if (mobile.trim() && !normalized) {
      setError(t('contact.errorMobile'));
      return;
    }
    setError('');
    const remaining = secondsLeftInCooldown();
    if (remaining > 0) return;
    markSubmitTime();
    const brief = getSessionBrief();
    await submitLead(
      {
        name: sanitizeText(name || 'Parent guide request', 80),
        mobile: normalized,
        message: 'Parent guide PDF requested'
      },
      getUtmSource(),
      brief.budgetSummary,
      brief.eligibilitySummary
    );
    setGuideOpen(false);
  }

  function handleGuideDownload() {
    celebrate();
    setGuideOpen(false);
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs">{t('contact.kicker')}</p>
        <h2 id="contact-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('contact.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">{t('contact.intro')}</p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('contact.formTitle')}</CardTitle>
            <Badge variant="muted">{t('contact.privacyBadge')}</Badge>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4" noValidate>
              <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
                {t('contact.name')}
                <input
                  type="text"
                  maxLength={80}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  className={fieldClass}
                />
              </label>
              <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
                {t('contact.mobile')}
                <input
                  type="tel"
                  inputMode="numeric"
                  value={mobile}
                  onChange={(event) => setMobile(event.target.value)}
                  autoComplete="tel"
                  placeholder="10-digit Indian mobile"
                  className={fieldClass}
                />
              </label>
              <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
                {t('contact.message')}
                <textarea
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className={fieldClass}
                />
              </label>
              <label className="flex min-h-[44px] items-center gap-3 font-body text-sm">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  className="h-5 w-5 accent-black"
                />
                {t('contact.consent')}
              </label>
              {/* Honeypot: hidden from humans, catches bots. Never rendered visually. */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label>
                  {t('contact.honeypotLabel')}
                  <input
                    type="text"
                    name={HONEYPOT_NAME}
                    value={honeypot}
                    onChange={(event) => setHoneypot(event.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" disabled={cooldown > 0}>
                  <Send size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
                  {cooldown > 0 ? t('contact.waiting', { seconds: cooldown }) : t('contact.submit')}
                </Button>
                <Button variant="outline" onClick={() => setGuideOpen(true)}>
                  <Download size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
                  {t('guide.cta')}
                </Button>
              </div>
              <p className="font-mono text-xs text-ink" role="status" aria-live="polite">{error || status}</p>
            </form>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-3">
          <Card>
            <CardHeader><CardTitle>{t('guide.cardTitle')}</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 gap-3">
              <p className="text-sm">{t('guide.cardIntro')}</p>
              <a
                href={PDF_CHECKLIST_PATH}
                download="checklist-2026.pdf"
                onClick={handleGuideDownload}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-yellow px-5 font-body text-sm font-medium text-night transition-colors duration-150 hover:bg-[#d97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-deep"
              >
                <Download size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
                {t('guide.directDownload')}
              </a>
              {waHandoff ? (
                <a
                  href={waHandoff}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-editorial bg-white px-5 font-mono text-sm font-medium text-black hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  <MessageCircle size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
                  {t('contact.whatsappHandoff')}
                </a>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={guideOpen} onOpenChange={setGuideOpen}>
        <DialogContent closeLabel={t('guide.close')}>
          <DialogTitle>{t('guide.modalTitle')}</DialogTitle>
          <DialogDescription>{t('guide.modalIntro')}</DialogDescription>
          <form onSubmit={handleGuideSubmit} className="mt-4 grid grid-cols-1 gap-3" noValidate>
            <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
              {t('guide.name')}
              <input
                type="text"
                maxLength={80}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
              {t('guide.mobile')}
              <input
                type="tel"
                inputMode="numeric"
                value={mobile}
                onChange={(event) => setMobile(event.target.value)}
                className={fieldClass}
              />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={cooldown > 0}>{t('guide.sendAndDownload')}</Button>
              <a
                href={PDF_CHECKLIST_PATH}
                download="checklist-2026.pdf"
                onClick={handleGuideDownload}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-yellow px-5 font-body text-sm font-medium text-night transition-colors duration-150 hover:bg-[#d97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-deep"
              >
                <Download size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
                {t('guide.skipDownload')}
              </a>
            </div>
            <p className="font-mono text-xs text-ink">{t('guide.noBlockNote')}</p>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
