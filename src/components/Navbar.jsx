import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, Search, X } from 'lucide-react';
import BrandMark from './BrandMark.jsx';
import CtaCluster from './CtaCluster.jsx';
import { applyDocumentLang, changeLanguage, persistLanguage } from '../i18n/index.js';

const CommandPalette = lazy(() => import('./ui/CommandPalette.jsx'));

const NAV_LINKS = [
  { key: 'costs', label: 'Costs', href: '#costs' },
  { key: 'compare', label: 'Compare', href: '#compare' },
  { key: 'cities', label: 'Cities', href: '#cities' },
  { key: 'eligibility', label: 'Eligibility', href: '#eligibility' },
  { key: 'admissions', label: 'Admissions', href: '#admissions' }
];

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]';

function SearchChip({ onOpen, className = '' }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Search universities, shortcut Control K"
      data-testid="nav-search"
      className={`inline-flex items-center gap-1.5 rounded-full border border-hairline bg-white px-3 py-1.5 font-mono text-[11px] font-medium text-ink-soft transition-colors duration-150 hover:border-[#C9C8C0] hover:text-ink ${FOCUS} ${className}`}
    >
      <Search size={16} strokeWidth={1.5} aria-hidden="true" />
      Ctrl K
    </button>
  );
}

function LanguagePill({ compact = false }) {
  const { i18n } = useTranslation();
  const current = i18n.language === 'hi' ? 'hi' : 'en';

  function switchTo(code) {
    if (code === current) return;
    changeLanguage(code);
    persistLanguage(code);
    applyDocumentLang(code);
  }

  return (
    <div
      role="group"
      aria-label="Language: English or Hindi"
      data-testid="lang-pill"
      className={`inline-flex items-center rounded-full border border-hairline bg-white p-0.5 ${compact ? '' : ''}`}
    >
      {[
        { code: 'en', label: 'EN' },
        { code: 'hi', label: 'HI' }
      ].map(({ code, label }) => (
        <button
          key={code}
          type="button"
          onClick={() => switchTo(code)}
          aria-pressed={current === code}
          className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition-colors duration-150 ${
            current === code ? 'bg-ink text-white' : 'text-ink-soft hover:text-ink'
          } ${FOCUS}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/**
 * Dual navigation for the Loopsii shell: the paper top bar, a floating
 * scroll-up pill that glides in after scrolling back up past the top bar
 * (desktop only), and a full-screen paper menu below 1024px.
 */
export default function Navbar() {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [pillVisible, setPillVisible] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const lastYRef = useRef(0);
  const tickingRef = useRef(false);
  const closeBtnRef = useRef(null);

  const openPalette = useCallback(() => {
    setPaletteMounted(true);
    setPaletteOpen(true);
  }, []);

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openPalette();
      }
      if (event.key === 'Escape') setMenuOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openPalette]);

  useEffect(() => {
    function onScroll() {
      if (tickingRef.current) return;
      tickingRef.current = true;
      window.requestAnimationFrame(() => {
        const y = window.scrollY;
        const goingUp = y < lastYRef.current;
        setPillVisible(y > 160 && goingUp);
        lastYRef.current = y;
        tickingRef.current = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    if (menuOpen) closeBtnRef.current?.focus();
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const linkClass = `rounded-full px-3 py-2 text-[15px] text-ink transition-colors duration-150 hover:bg-white ${FOCUS}`;

  return (
    <>
      <header className="relative z-40 border-b border-hairline bg-paper" data-testid="top-bar">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5">
          <a href="#top" aria-label="RxKplorers home" className={`rounded-md ${FOCUS}`}>
            <BrandMark className="text-lg" />
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex" data-testid="top-links">
            {NAV_LINKS.map(({ key, label, href }) => (
              <a key={href} href={href} className={linkClass}>
                {t(`nav.links.${key}`, label)}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <SearchChip onOpen={openPalette} />
            <LanguagePill />
            <CtaCluster href="#eligibility" compact testId="nav-cta">
              {t('nav.ctaEligibility', 'Check eligibility')}
            </CtaCluster>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label="Open the menu"
            data-testid="menu-toggle"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-white text-ink transition-colors duration-150 hover:bg-paper-alt lg:hidden ${FOCUS}`}
          >
            <Menu size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Floating scroll-up pill (desktop): appears after scrolling back up past the top bar */}
      <div
        data-testid="scroll-pill"
        className={`fixed left-1/2 top-3 z-50 hidden -translate-x-1/2 transition-[opacity,transform] duration-300 lg:block ${
          pillVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-4 opacity-0'
        }`}
      >
        <div className="flex items-center gap-4 rounded-full border border-hairline bg-white py-2 pl-4 pr-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
          <a href="#top" aria-label="RxKplorers home" className={`rounded-md ${FOCUS}`}>
            <BrandMark className="text-sm" />
          </a>
          <nav aria-label="Floating navigation" className="flex items-center gap-0.5">
            {NAV_LINKS.map(({ key, label, href }) => (
              <a
                key={href}
                href={href}
                className={`rounded-full px-2.5 py-1.5 text-[13px] text-ink-soft transition-colors duration-150 hover:bg-paper hover:text-ink ${FOCUS}`}
              >
                {t(`nav.links.${key}`, label)}
              </a>
            ))}
          </nav>
          <CtaCluster href="#eligibility" compact testId="pill-cta">
            {t('nav.ctaEligibility', 'Check eligibility')}
          </CtaCluster>
        </div>
      </div>

      {/* Full-screen paper menu (mobile / tablet) */}
      {menuOpen ? (
        <div
          className="bg-notebook-grid fixed inset-0 z-[60] overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          data-testid="mobile-menu"
        >
          <div className="mx-auto flex min-h-full max-w-6xl flex-col px-5 pb-10 pt-4">
            <div className="flex h-14 items-center justify-between">
              <BrandMark className="text-lg" />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close the menu"
                ref={closeBtnRef}
                className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-white text-ink transition-colors duration-150 hover:bg-paper-alt ${FOCUS}`}
              >
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="mt-4">
              {NAV_LINKS.map(({ key, label, href }) => (
                <a
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`block border-b border-hairline py-4 font-display text-[22px] font-medium tracking-[-0.01em] text-ink transition-colors duration-150 hover:text-ink-soft ${FOCUS}`}
                >
                  {t(`nav.links.${key}`, label)}
                </a>
              ))}
            </nav>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <SearchChip onOpen={() => { setMenuOpen(false); openPalette(); }} />
              <LanguagePill compact />
            </div>
            <div className="mt-6">
              <CtaCluster href="#eligibility" testId="menu-cta">
                {t('nav.ctaEligibility', 'Check eligibility')}
              </CtaCluster>
            </div>
          </div>
        </div>
      ) : null}

      {paletteMounted ? (
        <Suspense
          fallback={
            <div
              className="fixed left-1/2 top-[12vh] z-[70] w-[min(560px,92vw)] -translate-x-1/2 rounded-[16px] border border-hairline bg-white p-4 shadow-[0_16px_40px_rgba(28,28,26,0.16)]"
              data-testid="palette-skeleton"
            >
              <div className="h-11 w-full rounded-[12px] bg-paper-alt" />
              <div className="mt-3 h-3 w-2/3 rounded bg-paper-alt" />
              <div className="mt-2 h-3 w-1/2 rounded bg-paper-alt" />
              <div className="mt-2 h-3 w-3/5 rounded bg-paper-alt" />
            </div>
          }
        >
          <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        </Suspense>
      ) : null}
    </>
  );
}
