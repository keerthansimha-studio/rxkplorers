import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Coffee, GraduationCap, MapPin, Search, ShieldAlert, Wallet } from 'lucide-react';
import LiveRussiaProofBar from './components/sections/LiveRussiaProofBar.jsx';
import HeroSection from './components/sections/HeroSection.jsx';
import StatsBand from './components/sections/StatsBand.jsx';
import ParentTour from './components/sections/ParentTour.jsx';
import CostCalculator from './components/sections/CostCalculator.jsx';
import FeeEstimatePdf from './components/sections/FeeEstimatePdf.jsx';
import EligibilityChecker from './components/sections/EligibilityChecker.jsx';
import MapSection from './components/sections/MapSection.jsx';
import ScamDetector from './components/sections/ScamDetector.jsx';
import AdmissionRoadmap from './components/sections/AdmissionRoadmap.jsx';
import ReadinessTracker from './components/sections/ReadinessTracker.jsx';
import LivingWinterSimulator from './components/sections/LivingWinterSimulator.jsx';
import { useLenis } from './hooks/useLenis.js';
import { initMonitoring } from './config/monitoring.js';
import './styles/hero.css';

initMonitoring();

const CommandPalette = lazy(() => import('./components/ui/CommandPalette.jsx'));

const NAV_ITEMS = [
  { label: 'Route', href: '#route', icon: MapPin },
  { label: 'Budget', href: '#budget', icon: Wallet },
  { label: 'Map', href: '#map', icon: GraduationCap },
  { label: 'Safety', href: '#safety', icon: ShieldAlert }
];

export default function App() {
  useLenis();
  const [selectedCity, setSelectedCity] = useState(null);
  const [weather, setWeather] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);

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
              <Coffee className="h-5 w-5" aria-hidden="true" />
              <span className="font-display text-lg font-extrabold tracking-tight">RxKplorers</span>
            </a>
            <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
              {NAV_ITEMS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-3 font-mono text-sm text-ink hover:text-black"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </a>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              <button
                type="button"
                id="nav-search"
                onClick={openPalette}
                className="inline-flex min-h-[44px] items-center gap-2 border border-black bg-white px-3 font-mono text-xs font-medium text-black hover:bg-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Search Universities
                <span className="hidden text-ink sm:inline">Ctrl+K</span>
              </button>
              <span className="hidden font-mono text-[10px] tracking-widest text-ink md:inline">V2 / LAYER 2</span>
            </div>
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
          <MapSection />
          <ScamDetector />
          <AdmissionRoadmap />
          <ReadinessTracker />
          <LivingWinterSimulator weather={weather} />
        </main>

        <footer className="border-t border-editorial bg-cream">
          <div className="mx-auto max-w-6xl px-5 py-6 font-mono text-xs text-ink">
            RXKPLORERS V2 · LAYER 2 · SAMPLE DATA THROUGHOUT · VERIFY CURRENT CYCLES BEFORE PAYMENTS
          </div>
        </footer>

        {paletteMounted ? (
          <Suspense fallback={null}>
            <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
          </Suspense>
        ) : null}
      </div>
    </MotionConfig>
  );
}
