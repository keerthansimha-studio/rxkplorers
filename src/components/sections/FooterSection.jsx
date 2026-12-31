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
    <footer className="border-t border-editorial bg-cream" data-testid="site-footer">
      <div className="mx-auto grid grid-cols-1 max-w-6xl gap-4 px-5 py-6">
        <div className="grid grid-cols-1 gap-2 border border-editorial bg-white p-4" data-testid="nmc-verify">
          <p className="flex items-center gap-2 font-display text-base font-bold">
            <ShieldCheck size={18} strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />
            {t('nmc.title')}
          </p>
          <p className="max-w-3xl font-body text-sm text-ink">{t('nmc.instructions')}</p>
          <a
            href={NMC_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="nmc-link-footer"
            className="inline-flex min-h-[44px] items-center gap-2 border border-black bg-yellow px-4 font-mono text-sm font-medium text-black hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <ExternalLink size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
            {t('nmc.linkFooter')}
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setLegalOpen('privacy')}
            className="inline-flex min-h-[44px] items-center border border-black bg-white px-4 font-mono text-sm font-medium text-black hover:bg-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            {t('legal.privacyButton')}
          </button>
          <button
            type="button"
            onClick={() => setLegalOpen('terms')}
            className="inline-flex min-h-[44px] items-center border border-black bg-white px-4 font-mono text-sm font-medium text-black hover:bg-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            {t('legal.termsButton')}
          </button>
          {nmcLinks.slice(1).map((link) => (
            <a
              key={link.id}
              href={NMC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 px-2 font-mono text-xs text-ink underline hover:text-black"
            >
              {link.label}
            </a>
          ))}
        </div>

        <p className="font-mono text-xs text-ink">{t('footer.line')}</p>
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
            <p>{t('legal.termsCloseBody')}</p>
          </div>
        </DialogContent>
      </Dialog>
    </footer>
  );
}
