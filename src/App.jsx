import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Bot, Coffee, GraduationCap, MapPin, Search, ShieldAlert, Wallet } from 'lucide-react';
import LiveRussiaProofBar from './components/sections/LiveRussiaProofBar.jsx';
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
import HandoffFab from './components/ui/HandoffFab.jsx';
import ScamDetector from './components/sections/ScamDetector.jsx';
import AdmissionRoadmap from './components/sections/AdmissionRoadmap.jsx';
import ReadinessTracker from './components/sections/ReadinessTracker.jsx';
import LivingWinterSimulator from './components/sections/LivingWinterSimulator.jsx';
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
const HybridAssistant = lazy(() => import('./components/assistant/HybridAssistant.jsx'));

function LanguageToggle() {
  const { t, i18n } = useTranslation();
  const isHindi = i18n.language === 'hi';
  return (
    <button
      type="button"
      id="lang-toggle"
      onClick={() => {
        import('./i18n/index.js').then(({ changeLanguage }) => changeLanguage(isHindi ? 'en' : 'hi'));
      }}
      aria-label={t('nav.langAria')}
      aria-pressed={isHindi}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-black bg-white px-3 font-display text-sm font-bold text-black hover:bg-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
    >
      {isHindi ? 'EN' : 'हिं'}
    </button>
  );
}

function NavActions() {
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
        className="inline-flex min-h-[44px] items-center gap-2 border border-black bg-white px-3 font-mono text-xs font-medium text-black hover:bg-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
      >
        <Search size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{t('nav.search')}</span>
        <span className="hidden text-ink sm:inline">Ctrl+K</span>
      </button>
      <LanguageToggle />
      {paletteMounted ? (
        <Suspense fallback={null}>
          <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        </Suspense>
      ) : null}
    </div>
  );
}

const NAV_ITEMS = [
  { label: 'nav.route', href: '#route', icon: MapPin },
  { label: 'nav.budget', href: '#budget', icon: Wallet },
  { label: 'nav.map', href: '#map', icon: GraduationCap },
  { label: 'nav.safety', href: '#safety', icon: ShieldAlert }
];

export default function App() {
  useLenis();
  const { t } = useTranslation();
  const [selectedCity, setSelectedCity] = useState(null);
  const [weather, setWeather] = useState(null);
  const [assistantMounted, setAssistantMounted] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const handleSelectCity = useCallback((city) => {
    // The proof bar needs coordinates plus the sample winter average fallback.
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

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-black">
        <header className="sticky top-0 z-40 border-b border-editorial bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
            <a href="#route" className="flex items-center gap-2 border-b-2 border-yellow pb-1">
              <Coffee size={18} strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />
              <span className="font-display text-lg font-bold">RxKplorers</span>
            </a>
            <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
              {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-3 font-mono text-sm text-ink hover:text-black"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {t(label)}
                </a>
              ))}
            </nav>
            <NavActions />
          </div>
        </header>

        <LiveRussiaProofBar selectedCity={selectedCity} onWeatherSync={handleWeatherSync} />

        <main>
          <HeroSection activeCityId={selectedCity?.id} onSelectCity={handleSelectCity} />
          <StatsBand />
          <ParentTour />
          <CostCalculator />
          <FeeEstimatePdf />
          <EligibilityChecker />
          <TallyQuizSlot />
          <MapSection />
          <MediaSection />
          <CompareSection />
          <VideoCorner />
          <ReviewsSection />
          <ScamDetector />
          <AdmissionRoadmap />
          <ReadinessTracker />
          <LivingWinterSimulator weather={weather} />
          <ContactSection />
          <DocumentUpload />
          <BookingSection />
          <PortalSection />
        </main>

        <div className="fixed bottom-4 left-4 z-40">
          <button
            type="button"
            id="assistant-fab"
            onClick={() => { setAssistantMounted(true); setAssistantOpen(true); }}
            aria-label={t('assistant.openAria')}
            className="inline-flex min-h-[44px] items-center gap-2 border-2 border-black bg-white px-4 font-mono text-xs font-medium text-black shadow-[4px_4px_0_#0E0E0E] hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <Bot size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
            {t('assistant.open')}
          </button>
        </div>
        <HandoffFab />
        {assistantMounted ? (
          <Suspense fallback={null}>
            <HybridAssistant open={assistantOpen} onOpenChange={setAssistantOpen} />
          </Suspense>
        ) : null}

        <FooterSection />
      </div>
    </MotionConfig>
  );
}
