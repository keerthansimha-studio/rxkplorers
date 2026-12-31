import { useTranslation } from 'react-i18next';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import HeroSection from './components/HeroSection.jsx';
import IntroOrbitSection from './components/IntroOrbitSection.jsx';
import PainPillsSection from './components/PainPillsSection.jsx';
import CostPayoffSection, { LimeBand } from './components/CostPayoffSection.jsx';
import ManifestoSection from './components/ManifestoSection.jsx';
import { initMonitoring } from './config/monitoring.js';
import './i18n/index.js';
import { captureUtmSource } from './lib/leadPipeline.js';
import { setUtmSource } from './lib/sessionBrief.js';

// Capture ?src= before any quote URL replaceState can strip the parameter.
setUtmSource(captureUtmSource());

initMonitoring();

const ANCHOR_IDS = ['costs', 'compare', 'cities', 'eligibility', 'admissions'];

/**
 * Phase 1 shell (Loopsii v3): S1 hero + mosaic, S2 intro + orbit, S3 pain
 * pills, S4 cost payoff + lime band, quiet placeholder anchors for the
 * Phase 2/3 sections, S11 manifesto, and the periwinkle footer. Motion is
 * pure CSS + IntersectionObserver + rAF (no GSAP/Lenis/Lottie/Three).
 */
export default function App() {
  const { t } = useTranslation();

  return (
    <div id="top" className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main>
        <HeroSection />
        <IntroOrbitSection />
        <PainPillsSection />
        <CostPayoffSection />
        <LimeBand />

        {/* Placeholder anchor slots — Phase 2/3 sections mount here */}
        <section aria-label={t('anchors.note', 'Upcoming sections')} className="mx-auto max-w-6xl px-5 py-12">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {ANCHOR_IDS.map((id) => (
              <section key={id} id={id} className="card-paper scroll-mt-24" data-testid={`anchor-${id}`}>
                <p className="mono-micro">{t(`anchors.${id}`, id)}</p>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-soft">
                  {t('anchors.note', '')}
                </p>
              </section>
            ))}
          </div>
        </section>

        <ManifestoSection />
      </main>

      <Footer />
    </div>
  );
}
