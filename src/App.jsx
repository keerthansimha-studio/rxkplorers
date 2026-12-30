import { useCallback, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Coffee, GraduationCap, MapPin, ShieldAlert, Wallet } from 'lucide-react';
import LiveRussiaProofBar from './components/sections/LiveRussiaProofBar.jsx';
import HeroSection from './components/sections/HeroSection.jsx';
import StatsBand from './components/sections/StatsBand.jsx';
import EligibilityChecker from './components/sections/EligibilityChecker.jsx';
import ScamDetector from './components/sections/ScamDetector.jsx';
import AdmissionRoadmap from './components/sections/AdmissionRoadmap.jsx';
import ReadinessTracker from './components/sections/ReadinessTracker.jsx';
import LivingWinterSimulator from './components/sections/LivingWinterSimulator.jsx';
import { useLenis } from './hooks/useLenis.js';
import { initMonitoring } from './config/monitoring.js';
import './styles/hero.css';

initMonitoring();

const NAV_ITEMS = [
  { label: 'Route', href: '#route', icon: MapPin },
  { label: 'Budget', href: '#eligibility', icon: Wallet },
  { label: 'Safety', href: '#safety', icon: ShieldAlert },
  { label: 'Campus', href: '#living', icon: GraduationCap }
];

export default function App() {
  useLenis();
  const [selectedCity, setSelectedCity] = useState(null);
  const [weather, setWeather] = useState(null);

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
            <nav aria-label="Primary navigation" className="hidden items-center gap-1 sm:flex">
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
            <span className="font-mono text-[10px] tracking-widest text-ink">V2 / LAYER 1</span>
          </div>
        </header>

        <LiveRussiaProofBar selectedCity={selectedCity} onWeatherSync={handleWeatherSync} />

        <main>
          <HeroSection activeCityId={selectedCity?.id} onSelectCity={handleSelectCity} />
          <StatsBand />
          <EligibilityChecker />
          <ScamDetector />
          <AdmissionRoadmap />
          <ReadinessTracker />
          <LivingWinterSimulator weather={weather} />
        </main>

        <footer className="border-t border-editorial bg-cream">
          <div className="mx-auto max-w-6xl px-5 py-6 font-mono text-xs text-ink">
            RXKPLORERS V2 · LAYER 1 · SAMPLE DATA THROUGHOUT · VERIFY CURRENT CYCLES BEFORE PAYMENTS
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
