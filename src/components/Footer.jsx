import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './ui/Dialog.jsx';
import BrandMark from './BrandMark.jsx';
import CtaCluster from './CtaCluster.jsx';
import PixelStudents from './PixelStudents.jsx';
import { buildWhatsAppPrefill } from '../lib/sessionBrief.js';
import { captureUtmSource, createWhatsAppHandoff } from '../lib/leadPipeline.js';
import { setUtmSource } from '../lib/sessionBrief.js';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]';

const FOOTER_CARD_LINK = `inline-flex min-h-[44px] items-center text-[15px] text-ink underline decoration-[rgba(28,28,26,0.25)] underline-offset-4 transition-colors duration-150 hover:decoration-[#1C1C1A] ${FOCUS}`;

/**
 * Periwinkle footer band shell: fine argyle micro-pattern, the crop-mark
 * final CTA card, two pixel-art students, three white link cards, the NMC
 * footnote, and the slow bottom ticker (M11).
 */
export default function Footer() {
  const { t } = useTranslation();
  const [legalOpen, setLegalOpen] = useState(null); // null | 'privacy' | 'terms'
  const tickerLine = t('footer.ticker', 'Verified weekly · shaped by families · ').repeat(4);

  const [waUrl] = useState(() => {
    setUtmSource(captureUtmSource());
    return createWhatsAppHandoff(buildWhatsAppPrefill()) || 'https://www.whatsapp.com/';
  });

  return (
    <footer className="bg-periwinkle-argyle text-ink" data-testid="site-footer">
      <div className="mx-auto max-w-6xl px-5 pb-6 pt-14">
        {/* Crop-mark final CTA card */}
        <div className="card-paper card-print-marks mx-auto max-w-2xl text-center" data-testid="footer-cta-card">
          <h2 className="font-display text-[32px] font-medium leading-[1.1] tracking-[-0.02em] text-ink sm:text-[40px]">
            {t('footer.ctaTitle', 'Start your MBBS plan here')}
          </h2>
          <p className="script-eyebrow mt-3">{t('footer.ctaSubline', 'One guide, all your answers, one honest number')}</p>
          <div className="mt-6 flex justify-center">
            <CtaCluster href="#admissions" testId="footer-cta">
              Book a free counseling call
            </CtaCluster>
          </div>
        </div>

        <PixelStudents className="mt-10" size={56} />

        {/* Three white footer cards */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3" data-testid="footer-cards">
          <div className="card-paper">
            <p className="mono-micro">{t('footer.cardExplore', 'Explore')}</p>
            <ul className="mt-3 grid grid-cols-1 justify-items-start gap-1">
              <li><a className={FOOTER_CARD_LINK} href="#costs">{t('footer.linkCosts', 'Costs')}</a></li>
              <li><a className={FOOTER_CARD_LINK} href="#cities">{t('footer.linkCities', 'Cities')}</a></li>
              <li><a className={FOOTER_CARD_LINK} href="#admissions">{t('footer.linkGuide', 'Parent guide')}</a></li>
            </ul>
          </div>
          <div className="card-paper">
            <p className="mono-micro">{t('footer.cardTalk', 'Talk & follow')}</p>
            <ul className="mt-3 grid grid-cols-1 justify-items-start gap-1">
              <li>
                <a className={FOOTER_CARD_LINK} href={waUrl} target="_blank" rel="noopener noreferrer">{t('footer.linkWhatsApp', 'WhatsApp')}</a>
              </li>
              <li>
                <a className={FOOTER_CARD_LINK} href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer">{t('footer.linkYouTube', 'YouTube')}</a>
              </li>
              <li>
                <a className={FOOTER_CARD_LINK} href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">{t('footer.linkInstagram', 'Instagram')}</a>
              </li>
            </ul>
          </div>
          <div className="card-paper">
            <p className="mono-micro">{t('footer.cardLegal', 'Legal')}</p>
            <ul className="mt-3 grid grid-cols-1 justify-items-start gap-1">
              <li>
                <button
                  type="button"
                  onClick={() => setLegalOpen('privacy')}
                  className={`text-left ${FOOTER_CARD_LINK}`}
                  data-testid="footer-privacy"
                >
                  {t('legal.privacyButton', 'Privacy Policy')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setLegalOpen('terms')}
                  className={`text-left ${FOOTER_CARD_LINK}`}
                  data-testid="footer-terms"
                >
                  {t('legal.termsButton', 'Terms')}
                </button>
              </li>
              <li><span className="inline-flex min-h-[44px] items-center text-[15px] text-ink-soft">© RxKplorers 2026</span></li>
            </ul>
          </div>
        </div>

        <p className="mt-8 text-center text-[13px] text-ink">
          {t('footer.footnotePre', 'Verify every university and rule on')}{' '}
          <a
            href="https://www.nmc.org.in/"
            target="_blank"
            rel="noopener noreferrer"
            className={`underline decoration-[rgba(28,28,26,0.35)] underline-offset-4 transition-colors duration-150 hover:decoration-[#1C1C1A] ${FOCUS}`}
          >
            nmc.org.in
          </a>
          {t('footer.footnotePost', '.')}
        </p>

        <div className="mt-6 flex justify-center">
          <BrandMark className="text-base" />
        </div>
      </div>

      {/* Ticker strip (M11) */}
      <div
        className="ticker-viewport overflow-hidden border-t border-[rgba(28,28,26,0.18)] py-2.5"
        data-testid="footer-ticker"
      >
        <div className="ticker-strip" aria-hidden="true">
          <span className="mono-micro whitespace-pre px-1 text-ink">{tickerLine}</span>
          <span className="mono-micro whitespace-pre px-1 text-ink">{tickerLine}</span>
        </div>
      </div>

      {/* Legal modals (content preserved from the V2 i18n resources) */}
      <Dialog open={legalOpen === 'privacy'} onOpenChange={(next) => { if (!next) setLegalOpen(null); }}>
        <DialogContent className="max-w-[40rem]" closeLabel={t('legal.privacyClose', 'Close')}>
          <DialogTitle>{t('legal.privacyTitle', 'Privacy Policy')}</DialogTitle>
          <DialogDescription>{t('legal.privacyUpdated', '')}</DialogDescription>
          <div className="mt-4 grid grid-cols-1 gap-3 overflow-y-auto pr-1 font-body text-sm text-ink" data-lenis-prevent data-testid="privacy-modal">
            <p className="mono-micro">{t('legal.privacyHostingTitle', '')}</p>
            <p>{t('legal.privacyHostingBody', '')}</p>
            <p className="mono-micro">{t('legal.privacyStorageTitle', '')}</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t('legal.privacyStorageReadiness', '')}</li>
              <li>{t('legal.privacyStorageLang', '')}</li>
              <li>{t('legal.privacyStorageSession', '')}</li>
            </ul>
            <p className="mono-micro">{t('legal.privacyExternalTitle', '')}</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t('legal.privacyExternalWeather', '')}</li>
              <li>{t('legal.privacyExternalFx', '')}</li>
            </ul>
            <p className="mono-micro">{t('legal.privacySubmissionTitle', '')}</p>
            <p>{t('legal.privacySubmissionBody', '')}</p>
            <p>{t('legal.privacyNoSale', '')}</p>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={legalOpen === 'terms'} onOpenChange={(next) => { if (!next) setLegalOpen(null); }}>
        <DialogContent className="max-w-[40rem]" closeLabel={t('legal.termsClose', 'Close')}>
          <DialogTitle>{t('legal.termsTitle', 'Terms of Service')}</DialogTitle>
          <DialogDescription>{t('legal.termsUpdated', '')}</DialogDescription>
          <div className="mt-4 grid grid-cols-1 gap-3 overflow-y-auto pr-1 font-body text-sm text-ink" data-lenis-prevent data-testid="terms-modal">
            <p>{t('legal.termsInfoTitleBody', '')}</p>
            <p className="mono-micro">{t('legal.termsDisclaimerTitle', '')}</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t('legal.termsNoGuarantee', '')}</li>
              <li>{t('legal.termsSampleData', '')}</li>
              <li>{t('legal.termsVerifyCycles', '')}</li>
              <li>{t('legal.termsNmcRules', '')}</li>
            </ul>
          </div>
        </DialogContent>
      </Dialog>
    </footer>
  );
}
