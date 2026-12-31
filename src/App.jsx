import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { CalendarCheck, Compass, GraduationCap, MapPin, Menu, MessageCircle, Scale, Search, ShieldCheck, Wallet, X } from 'lucide-react';
import HeroSection from './components/sections/HeroSection.jsx';
import StatsBand from './components/sections/StatsBand.jsx';
import ParentTour from './components/sections/ParentTour.jsx';
import CostCalculator from './components/sections/CostCalculator.jsx';
import FeeEstimatePdf from './components/sections/FeeEstimatePdf.jsx';
import EligibilityChecker from './components/sections/EligibilityChecker.jsx';
import MapSection from './components/sections/MapSection.jsx';
import MediaSection from './components/sections/MediaSection.jsx';
import CompareSection from './components/sections/CompareSection.jsx';
import VideoCorner from './components/sections/VideoCorner.jsx';
import ReviewsSection from './components/sections/ReviewsSection.jsx';
import FooterSection from './components/sections/FooterSection.jsx';
import ContactSection from './components/sections/ContactSection.jsx';
import TallyQuizSlot from './components/sections/TallyQuizSlot.jsx';
import DocumentUpload from './components/sections/DocumentUpload.jsx';
import BookingSection from './components/sections/BookingSection.jsx';
import PortalSection from './components/sections/PortalSection.jsx';
import QrHandoffCard from './components/sections/QrHandoffCard.jsx';
import FloatingDock from './components/ui/FloatingDock.jsx';
import ScamDetector from './components/sections/ScamDetector.jsx';
import AdmissionRoadmap from './components/sections/AdmissionRoadmap.jsx';
import ReadinessTracker from './components/sections/ReadinessTracker.jsx';
import { useLenis } from './hooks/useLenis.js';
import { initMonitoring } from './config/monitoring.js';
import './i18n/index.js';
import './styles/hero.css';
import { captureUtmSource } from './lib/leadPipeline.js';
import { setUtmSource } from './lib/sessionBrief.js';

// Capture ?src= before any quote URL replaceState can strip the parameter.
setUtmSource(captureUtmSource());

initMonitoring();

const CommandPalette = lazy(() => import('./components/ui/CommandPalette.jsx'));

const NAV_ITEMS = [
  { label: 'nav.calc', href: '#budget', icon: Wallet },
  { label: 'nav.compare', href: '#compare', icon: Scale },
  { label: 'nav.cities', href: '#map', icon: MapPin },
  { label: 'nav.eligibility', href: '#eligibility', icon: ShieldCheck },
  { label: 'nav.campus', href: '#media', icon: GraduationCap },
  { label: 'nav.admissions', href: '#admissions', icon: CalendarCheck }
];

function NavActions({ onNavigate }) {
  const { t } = useTranslation();
  const [paletteMounted, setPaletteMounted] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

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
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openPalette]);

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        id="nav-search"
        onClick={openPalette}
        aria-label={t('nav.search')}
        className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg border border-white/20 bg-white/8 px-3 font-body text-sm text-herotext transition-colors duration-150 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-herotext"
      >
        <Search size={18} strokeWidth={1.5} aria-hidden="true" />
        <span className="hidden sm:inline">{t('nav.search')}</span>
        <span className="hidden rounded border border-white/25 px-1.5 py-0.5 font-mono text-[10px] text-herotext-2 sm:inline">Ctrl+K</span>
      </button>
      <button
        type="button"
        onClick={() => {
          onNavigate?.('#eligibility');
          document.getElementById('eligibility')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        data-testid="nav-cta-eligibility"
        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-yellow px-4 font-body text-sm font-medium text-night transition-colors duration-150 hover:bg-[#d97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-herotext"
      >
        <ShieldCheck size={18} strokeWidth={1.5} aria-hidden="true" />
        <span className="hidden whitespace-nowrap md:inline">{t('nav.ctaEligibility')}</span>
      </button>
      {paletteMounted ? (
        <Suspense fallback={null}>
          <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        </Suspense>
      ) : null}
    </div>
  );
}

export default function App() {
  useLenis();
  const { t } = useTranslation();
  const [selectedCity, setSelectedCity] = useState(null);
  const [weather, setWeather] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleSelectCity = useCallback((city) => {
    // The corridor bar and city dossier need coordinates plus the sample
    // winter average fallback.
    setSelectedCity({
      id: city.id,
      name: city.name,
      lat: city.lat,
      lon: city.lon,
      avgWinterC: Number.isFinite(city.avgWinterC) ? city.avgWinterC : null
    });
  }, []);

  const handleWeatherSync = useCallback((detail) => {
    setWeather(detail);
  }, []);

  const navigate = useCallback((href) => {
    setDrawerOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-paper text-black">
        <header className="sticky top-0 z-40 border-b border-white/12 bg-night/95 text-herotext backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
            <a href="#route" className="flex items-center gap-2 rounded-lg px-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-herotext">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-yellow/15 text-yellow" aria-hidden="true">
                <Compass size={18} strokeWidth={1.5} />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">RxKplorers</span>
            </a>
            <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
              {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 font-body text-sm text-herotext-2 transition-colors duration-150 hover:bg-white/8 hover:text-herotext focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-herotext"
                >
                  <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                  {t(label)}
                </a>
              ))}
            </nav>
            <div className="lg:hidden">
              <button
                type="button"
                onClick={() => setDrawerOpen((open) => !open)}
                aria-expanded={drawerOpen}
                aria-label={drawerOpen ? t('nav.closeMenu') : t('nav.openMenu')}
                data-testid="nav-drawer-toggle"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-white/20 bg-white/8 text-herotext transition-colors duration-150 hover:bg-white/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-herotext"
              >
                {drawerOpen ? <X size={18} strokeWidth={1.5} aria-hidden="true" /> : <Menu size={18} strokeWidth={1.5} aria-hidden="true" />}
              </button>
            </div>
            <NavActions onNavigate={navigate} />
          </div>
          {drawerOpen ? (
            <nav aria-label="Mobile navigation" data-testid="nav-drawer" className="border-t border-white/12 bg-night lg:hidden">
              <div className="mx-auto grid max-w-7xl grid-cols-1 gap-1 px-4 py-3">
                {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    onClick={(event) => {
                      event.preventDefault();
                      navigate(href);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3 font-body text-sm text-herotext-2 transition-colors duration-150 hover:bg-white/8 hover:text-herotext"
                  >
                    <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                    {t(label)}
                  </a>
                ))}
              </div>
            </nav>
          ) : null}
        </header>

        <main>
          <HeroSection
            activeCityId={selectedCity?.id}
            onSelectCity={handleSelectCity}
            selectedCity={selectedCity}
            onWeatherSync={handleWeatherSync}
          />
          <StatsBand />
          <CostCalculator />
          <FeeEstimatePdf />
          <CompareSection />
          <MapSection selectedCity={selectedCity} onSelectCity={handleSelectCity} weather={weather} />
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-0 px-5 lg:grid-cols-2 lg:gap-5">
            <div className="grid grid-cols-1">
              <EligibilityChecker />
              <TallyQuizSlot />
            </div>
            <ScamDetector />
          </div>
          <AdmissionRoadmap />
          <ReadinessTracker />
          <MediaSection />
          <VideoCorner />
          <ReviewsSection />
          <section id="admissions" aria-label="Admissions desk" className="mx-auto max-w-7xl px-5 py-10">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="grid grid-cols-1">
                <ContactSection />
                <BookingSection />
              </div>
              <div className="grid grid-cols-1">
                <DocumentUpload />
                <QrHandoffCard />
                <PortalSection />
              </div>
            </div>
          </section>
        </main>

        <FloatingDock />

        <FooterSection />
      </div>
    </MotionConfig>
  );
}
