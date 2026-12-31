import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../ui/Dialog.jsx';

const NMC_URL = 'https://www.nmc.org.in/';

/**
 * Footer with Termly-style legal modals and the direct NMC verification
 * link. Every statement is honest about what the site stores, sends, and
 * does not promise.
 */
export default function FooterSection() {
  const { t } = useTranslation();
  const [legalOpen, setLegalOpen] = useState(null); // null | 'privacy' | 'terms'

  const nmcLinks = [
    { id: 'footer', label: t('nmc.linkFooter') },
    { id: 'eligibility', label: t('nmc.linkEligibility') },
    { id: 'safety', label: t('nmc.linkSafety') }
  ];

  return (
    <footer className="bg-night text-herotext" data-testid="site-footer">
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-4 px-5 py-8">
        <div className="grid grid-cols-1 gap-2 rounded-xl border border-white/12 bg-white/5 p-5" data-testid="nmc-verify">
          <p className="flex items-center gap-2 font-display text-base font-bold">
            <ShieldCheck size={18} strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />
            {t('nmc.title')}
          </p>
          <p className="max-w-3xl font-body text-sm text-herotext-2">{t('nmc.instructions')}</p>
          <a
            href={NMC_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="nmc-link-footer"
            className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-yellow px-4 font-body text-sm font-medium text-night transition-colors duration-150 hover:bg-[#d97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-herotext"
          >
            <ExternalLink size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
            {t('nmc.linkFooter')}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setLegalOpen('privacy')}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-white/20 bg-white/8 px-4 font-body text-sm font-medium text-herotext transition-colors duration-150 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-herotext"
          >
            {t('legal.privacyButton')}
          </button>
          <button
            type="button"
            onClick={() => setLegalOpen('terms')}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-white/20 bg-white/8 px-4 font-body text-sm font-medium text-herotext transition-colors duration-150 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-herotext"
          >
            {t('legal.termsButton')}
          </button>
          {nmcLinks.slice(1).map((link) => (
            <a
              key={link.id}
              href={NMC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 px-2 font-body text-sm text-herotext-2 underline transition-colors duration-150 hover:text-herotext"
            >
              {link.label}
            </a>
          ))}
        </div>

        <p className="font-mono text-xs text-herotext-2">{t('footer.line')}</p>
      </div>

      <Dialog open={legalOpen === 'privacy'} onOpenChange={(next) => { if (!next) setLegalOpen(null); }}>
        <DialogContent className="max-w-[40rem]" closeLabel={t('legal.privacyClose')}>
          <DialogTitle>{t('legal.privacyTitle')}</DialogTitle>
          <DialogDescription>{t('legal.privacyUpdated')}</DialogDescription>
          <div className="mt-4 grid grid-cols-1 gap-3 overflow-y-auto pr-1 font-body text-sm text-black" data-lenis-prevent data-testid="privacy-modal">
            <p className="font-mono text-xs font-medium text-ink">{t('legal.privacyHostingTitle')}</p>
            <p>{t('legal.privacyHostingBody')}</p>
            <p className="font-mono text-xs font-medium text-ink">{t('legal.privacyStorageTitle')}</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t('legal.privacyStorageReadiness')}</li>
              <li>{t('legal.privacyStorageLang')}</li>
              <li>{t('legal.privacyStorageSession')}</li>
            </ul>
            <p className="font-mono text-xs font-medium text-ink">{t('legal.privacyExternalTitle')}</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t('legal.privacyExternalWeather')}</li>
              <li>{t('legal.privacyExternalFx')}</li>
            </ul>
            <p className="font-mono text-xs font-medium text-ink">{t('legal.privacySubmissionTitle')}</p>
            <p>{t('legal.privacySubmissionBody')}</p>
            <p>{t('legal.privacyNoSale')}</p>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={legalOpen === 'terms'} onOpenChange={(next) => { if (!next) setLegalOpen(null); }}>
        <DialogContent className="max-w-[40rem]" closeLabel={t('legal.termsClose')}>
          <DialogTitle>{t('legal.termsTitle')}</DialogTitle>
          <DialogDescription>{t('legal.termsUpdated')}</DialogDescription>
          <div className="mt-4 grid grid-cols-1 gap-3 overflow-y-auto pr-1 font-body text-sm text-black" data-lenis-prevent data-testid="terms-modal">
            <p>{t('legal.termsInfoTitleBody')}</p>
            <p className="font-mono text-xs font-medium text-ink">{t('legal.termsDisclaimerTitle')}</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>{t('legal.termsNoGuarantee')}</li>
              <li>{t('legal.termsSampleData')}</li>
              <li>{t('legal.termsVerifyCycles')}</li>
              <li>{t('legal.termsNmcRules')}</li>
            </ul>
          </div>
        </DialogContent>
      </Dialog>
    </footer>
  );
}
