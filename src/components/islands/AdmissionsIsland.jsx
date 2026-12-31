import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  captureUtmSource, createWhatsAppHandoff, markSubmitTime,
  normalizeIndianMobile, secondsLeftInCooldown, submitLead, SUBMIT_COOLDOWN_MS,
  HONEYPOT_NAME
} from '../../lib/leadPipeline.js';
import { buildWhatsAppPrefill, getSessionBrief, getUtmSource } from '../../lib/sessionBrief.js';
import { celebrate } from '../../lib/celebrate.js';
import { sanitizeText } from '../../lib/quote.js';
import { ENV } from '../../config/env.js';

const DropzoneBox = lazy(() => import('../upload/DropzoneBox.jsx'));
const QrCodeSvg = lazy(() => import('qrcode.react').then((m) => ({ default: m.QRCodeSVG })));
const PortalAuth = lazy(() => import('../clerk/PortalAuth.jsx'));

function formatBytes(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const field =
  'min-h-[44px] w-full rounded-[12px] border border-hairline bg-white px-3 text-[14px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]';

/**
 * #admissions island: counselling form (validated, honeypot, cooldown,
 * best-effort delivery), parent guide PDF (button + rx:download-guide),
 * document evaluation dropzone (lazy), fixed-slot counselling link, the
 * shareable-quote QR (lazy) and the env-gated Clerk portal (lazy).
 */
export default function AdmissionsIsland() {
  const { t } = useTranslation();

  // form state (ported V2 semantics, unchanged)
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [guideStatus, setGuideStatus] = useState('');

  // upload state
  const [uploadConsent, setUploadConsent] = useState(false);
  const [localFile, setLocalFile] = useState(null);
  const [uploadState, setUploadState] = useState('idle');
  const [cloudinaryRef, setCloudinaryRef] = useState(null);
  const [uploadError, setUploadError] = useState('');

  const [quoteUrl, setQuoteUrl] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => {
      setCooldown(secondsLeftInCooldown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // The QR carries the live shareable quote URL (calculator keeps it in sync).
  useEffect(() => {
    const sync = () => {
      try {
        setQuoteUrl(window.location.href);
      } catch {
        setQuoteUrl('');
      }
    };
    sync();
    const timer = window.setInterval(sync, 2000);
    return () => window.clearInterval(timer);
  }, []);

  // Parent guide: S9 CTA + footer link both dispatch rx:download-guide.
  async function downloadGuide() {
    celebrate();
    setGuideStatus(t('islands.admissions.guideDone', ''));
    // Fire-and-forget lead so configured channels know about the request.
    const brief = getSessionBrief();
    submitLead(
      { name: sanitizeText(name || 'Parent guide request', 80), mobile: normalizeIndianMobile(mobile), message: 'Parent guide PDF requested' },
      getUtmSource(),
      brief.budgetSummary,
      brief.eligibilitySummary
    );
    try {
      const anchor = document.createElement('a');
      anchor.href = './assets/docs/checklist-2026.pdf';
      anchor.download = 'rxkplorers-parent-guide-2026.pdf';
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
    } catch {
      // Download blocked: the S9 card and footer link remain available.
    }
  }

  useEffect(() => {
    const handler = () => downloadGuide();
    window.addEventListener('rx:download-guide', handler);
    return () => window.removeEventListener('rx:download-guide', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, mobile]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (honeypot) {
      setStatus(t('contact.honeypotNote', ''));
      setError('');
      return;
    }
    if (!name.trim()) {
      setError(t('contact.errorName', ''));
      return;
    }
    const normalized = normalizeIndianMobile(mobile);
    if (!normalized) {
      setError(t('contact.errorMobile', ''));
      return;
    }
    if (!consent) {
      setError(t('contact.errorConsent', ''));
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
    setStatus(t(`contact.delivery.${delivery}`, ''));
    celebrate();
  }

  const waHandoff = useMemo(() => createWhatsAppHandoff(buildWhatsAppPrefill()), []);

  function handleVerified({ file, cloudinaryRef: ref, state }) {
    setLocalFile(file);
    setCloudinaryRef(ref);
    setUploadState(state);
  }

  return (
    <section id="admissions" aria-labelledby="admissions-title" className="scroll-mt-24 py-16 lg:py-24" data-testid="admissions-island">
      <div className="mx-auto max-w-6xl px-5">
        <p className="script-eyebrow">{t('islands.admissions.eyebrow', '')}</p>
        <h2
          id="admissions-title"
          className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-ink"
        >
          {t('islands.admissions.title', '')}
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Counselling form */}
          <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8 lg:col-span-6" data-testid="contact-form">
            <p className="mono-micro">{t('islands.admissions.formHeading', '')}</p>
            <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4" noValidate>
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('contact.name', '')}
                <input
                  type="text" value={name} maxLength={80} autoComplete="name"
                  onChange={(e) => setName(e.target.value)} className={field} data-testid="contact-name"
                />
              </label>
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('contact.mobile', '')}
                <input
                  type="tel" value={mobile} inputMode="numeric" autoComplete="tel"
                  onChange={(e) => setMobile(e.target.value)} className={field} data-testid="contact-mobile"
                />
              </label>
              <label className="grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('contact.message', '')}
                <textarea
                  value={message} maxLength={500} rows={3}
                  onChange={(e) => setMessage(e.target.value)} className={`${field} min-h-[88px]`}
                  data-testid="contact-message"
                />
              </label>
              <label className="flex min-h-[44px] items-center gap-3 text-[14px] text-ink">
                <input
                  type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}
                  className="h-5 w-5 accent-[#1C1C1A]" data-testid="contact-consent"
                />
                {t('contact.consent', '')}
              </label>
              {/* honeypot: invisible to humans */}
              <label className="sr-only" aria-hidden="true">
                {t('contact.honeypotLabel', '')}
                <input
                  type="text"
                  name={HONEYPOT_NAME}
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  data-testid="contact-honeypot"
                />
              </label>
              {error && (
                <p className="text-[14px] font-medium text-ink" role="alert" data-testid="contact-error">{error}</p>
              )}
              <button
                type="submit"
                disabled={cooldown > 0}
                data-testid="contact-submit"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ink px-6 text-[14px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:bg-[#2A2A26] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
              >
                {cooldown > 0 ? t('contact.waiting', { seconds: cooldown }) : t('contact.submit', '')}
              </button>
              <p aria-live="polite" className="min-h-[20px] text-[14px] font-medium text-ink-soft" data-testid="contact-status">{status}</p>
            </form>

            {waHandoff && (
              <div className="mt-4 rounded-[12px] bg-paper-alt p-4" data-testid="wa-handoff-card">
                <p className="text-[14px] font-medium text-ink">{t('islands.admissions.waCard', '')}</p>
                <a
                  href={waHandoff}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="wa-handoff-link"
                  className="mt-2 inline-flex min-h-[44px] items-center rounded-full border border-hairline bg-white px-4 text-[14px] font-medium text-ink transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
                >
                  WhatsApp
                </a>
                <p className="mt-2 text-[12px] leading-snug text-ink">{t('islands.admissions.waHandoffNote', '')}</p>
              </div>
            )}
          </div>

          {/* Guide + Cal + QR column */}
          <div className="grid grid-cols-1 gap-6 lg:col-span-6">
            <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8" data-testid="guide-card">
              <p className="mono-micro">{t('islands.admissions.guideTitle', '')}</p>
              <p className="mt-2 text-[15px] text-ink-soft">{t('islands.admissions.guideNote', '')}</p>
              <button
                type="button"
                onClick={downloadGuide}
                data-testid="guide-download"
                className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-ink px-6 text-[14px] font-medium text-[#F4F3EF] transition-colors duration-150 hover:bg-[#2A2A26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
              >
                {t('islands.admissions.guideBtn', '')}
              </button>
              <p aria-live="polite" className="mt-2 min-h-[20px] text-[13px] font-medium text-ink-soft" data-testid="guide-status">{guideStatus}</p>
            </div>

            <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8" data-testid="cal-card">
              <p className="mono-micro">{t('islands.admissions.calTitle', '')}</p>
              <p className="mt-2 text-[15px] text-ink-soft">{t('islands.admissions.calIntro', '')}</p>
              {ENV.CAL_LINK ? (
                <a
                  href={ENV.CAL_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="cal-link"
                  className="mt-4 inline-flex min-h-[44px] items-center rounded-full border border-hairline bg-white px-5 text-[14px] font-medium text-ink transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
                >
                  {t('islands.admissions.calTitle', '')}
                </a>
              ) : (
                <p className="mt-3 font-mono text-[12px] text-ink-soft" data-testid="cal-dormant">{t('islands.admissions.calDormant', '')}</p>
              )}
            </div>

            <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8" data-testid="qr-card">
              <p className="mono-micro">{t('islands.admissions.qrTitle', '')}</p>
              <p className="mt-2 text-[15px] text-ink-soft">{t('islands.admissions.qrIntro', '')}</p>
              <div className="mt-4 grid place-items-center rounded-[12px] bg-white p-4">
                {quoteUrl ? (
                  <Suspense fallback={<div className="h-[168px] w-[168px] rounded-[12px] bg-paper-alt" />}>
                    <QrCodeSvg value={quoteUrl} size={168} level="M" role="img" aria-label={t('islands.admissions.qrTitle', '')} data-testid="quote-qr" />
                  </Suspense>
                ) : (
                  <div className="h-[168px] w-[168px]" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Upload + portal */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8" data-testid="upload-card">
            <p className="mono-micro">{t('islands.admissions.uploadHeading', '')}</p>
            <label className="mt-4 flex min-h-[44px] items-center gap-3 text-[14px] text-ink">
              <input
                type="checkbox"
                checked={uploadConsent}
                onChange={(event) => setUploadConsent(event.target.checked)}
                className="h-5 w-5 accent-[#1C1C1A]"
                data-testid="upload-consent"
              />
              {t('upload.consent', '')}
            </label>
            <Suspense fallback={<div className="mt-3 grid min-h-[140px] w-full place-items-center rounded-[12px] border border-dashed border-hairline bg-paper-alt" data-testid="upload-skeleton" />}>
              <DropzoneBox
                consent={uploadConsent}
                uploadState={uploadState}
                cloudinaryRef={cloudinaryRef}
                onVerified={handleVerified}
                onError={setUploadError}
                onReset={() => setUploadError('')}
                t={t}
              />
            </Suspense>
            <p className="mt-3 min-h-[20px] font-mono text-[12px] text-ink-soft" role="status" aria-live="polite" data-testid="upload-error">{uploadError}</p>
            {localFile && (
              <div className="rounded-[12px] bg-paper-alt p-4" data-testid="upload-result">
                <p className="mono-micro">{t('upload.verifiedLabel', '')}</p>
                <p className="mt-1 text-[14px] text-ink">
                  {t('upload.fileLine', { name: localFile.name, size: formatBytes(localFile.size), type: localFile.type || t('upload.typeUnknown', '') })}
                </p>
              </div>
            )}
          </div>

          <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8" data-testid="portal-card">
            <p className="mono-micro">{t('islands.admissions.portalHeading', '')}</p>
            {ENV.CLERK_PUBLISHABLE_KEY ? (
              <Suspense fallback={<div className="mt-3 min-h-[112px] w-full rounded-[12px] bg-paper-alt" data-testid="portal-skeleton" />}>
                <PortalAuth publishableKey={ENV.CLERK_PUBLISHABLE_KEY} />
              </Suspense>
            ) : (
              <p className="mt-3 text-[14px] leading-relaxed text-ink-soft" data-testid="portal-dormant">
                {t('islands.admissions.portalDormant', '')}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
