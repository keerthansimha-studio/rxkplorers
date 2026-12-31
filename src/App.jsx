import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import HeroSection from './components/HeroSection.jsx';
import IntroOrbitSection from './components/IntroOrbitSection.jsx';
import PainPillsSection from './components/PainPillsSection.jsx';
import CostPayoffSection, { LimeBand } from './components/CostPayoffSection.jsx';
import ToolkitCarouselSection from './components/ToolkitCarouselSection.jsx';
import BentoStagesSection from './components/BentoStagesSection.jsx';
import RoadmapArcSection from './components/RoadmapArcSection.jsx';
import FeeGuideSection from './components/FeeGuideSection.jsx';
import FaqSection from './components/FaqSection.jsx';
import ManifestoSection from './components/ManifestoSection.jsx';
import { initMonitoring } from './config/monitoring.js';
import './i18n/index.js';
import { captureUtmSource } from './lib/leadPipeline.js';
import { setUtmSource } from './lib/sessionBrief.js';

// Interactive islands: every heavy dependency stays in its own lazy chunk.
const CostCalculatorIsland = lazy(() => import('./components/islands/CostCalculatorIsland.jsx'));
const CompareIsland = lazy(() => import('./components/islands/CompareIsland.jsx'));
const CityMapIsland = lazy(() => import('./components/islands/CityMapIsland.jsx'));
const EligibilityIsland = lazy(() => import('./components/islands/EligibilityIsland.jsx'));
const CampusIsland = lazy(() => import('./components/islands/CampusIsland.jsx'));
const AdmissionsIsland = lazy(() => import('./components/islands/AdmissionsIsland.jsx'));
const PlannerTour = lazy(() => import('./components/islands/PlannerTour.jsx'));
const FloatingDock = lazy(() => import('./components/ui/FloatingDock.jsx'));

// Capture ?src= before any quote URL replaceState can strip the parameter.
setUtmSource(captureUtmSource());

initMonitoring();

// Reserve close to the real island height per breakpoint so the Suspense
// swap causes no visible layout shift (desktop >=1024px vs stacked mobile).
const IS_DESKTOP = typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

function IslandFallback({ desktop = 480, mobile = 640 }) {
  // Calm architectural wireframe on the paper card: no shimmer, no pulse.
  // The frame reserves the measured island height per breakpoint so the
  // chunk swap shifts nothing; inner blocks are decorative only.
  return (
    <div
      className="mx-auto max-w-6xl px-5 py-8"
      style={{ minHeight: IS_DESKTOP ? desktop : mobile }}
      aria-hidden="true"
      data-testid="island-fallback"
    >
      <div className="card-paper rounded-[16px] border border-hairline bg-paper-alt/40 p-6 sm:p-8">
        <div className="h-3 w-28 rounded bg-paper-alt" />
        <div className="mt-4 h-7 w-2/3 rounded bg-paper-alt" />
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-[12px] border border-hairline bg-white/60 p-5 lg:col-span-7">
            <div className="h-3 w-24 rounded bg-paper-alt" />
            <div className="mt-4 h-11 w-full rounded-[12px] bg-paper-alt" />
            <div className="mt-3 h-11 w-full rounded-[12px] bg-paper-alt" />
          </div>
          <div className="rounded-[12px] border border-hairline bg-white/60 p-5 lg:col-span-5">
            <div className="h-3 w-20 rounded bg-paper-alt" />
            <div className="mt-4 space-y-3">
              <div className="h-4 w-full rounded bg-paper-alt" />
              <div className="h-4 w-5/6 rounded bg-paper-alt" />
              <div className="h-4 w-2/3 rounded bg-paper-alt" />
            </div>
            <div className="mt-6 h-20 w-full rounded-[12px] bg-paper-alt" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Loopsii v3 full page: S1-S7 narrative, S9 fee guide, S10 FAQ, then the
 * Phase 3 interactive islands at their anchor slots (#costs #compare
 * #cities #eligibility #campus #admissions), S11 manifesto, S12 footer.
 *
 * S8 (reviews policy) is env-gated: it renders ONLY when
 * ENV.REVIEWS_WIDGET_ID (src/config/env.js) is configured. The variable
 * ships empty by default, so the section is omitted completely — no
 * placeholder slots, no fabricated testimonials.
 */
export default function App() {
  return (
    <div id="top" className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main>
        <HeroSection />
        <IntroOrbitSection />
        <PainPillsSection />
        <CostPayoffSection />
        <LimeBand />

        {/* S5 toolkit sticky stacking carousel (M4) */}
        <ToolkitCarouselSection />

        {/* S6 bento grid + sticky stage rail (M5) */}
        <BentoStagesSection />

        {/* S7 roadmap arc (M6) */}
        <RoadmapArcSection />

        {/* S8 renders here only with a configured review widget ID (see env.js) */}

        {/* S9 fee guide card (dispatches rx:download-guide) */}
        <FeeGuideSection />

        {/* S10 sticky FAQ accordion (M8) */}
        <FaqSection />

        {/* Phase 3 interactive islands */}
        <Suspense fallback={<IslandFallback desktop={1973} mobile={3074} />}>
          <CostCalculatorIsland />
        </Suspense>

        <Suspense fallback={<IslandFallback desktop={876} mobile={848} />}>
          <CompareIsland />
        </Suspense>

        <Suspense fallback={<IslandFallback desktop={1537} mobile={2190} />}>
          <CityMapIsland />
        </Suspense>

        <Suspense fallback={<IslandFallback desktop={1716} mobile={2774} />}>
          <EligibilityIsland />
        </Suspense>

        <Suspense fallback={<IslandFallback desktop={823} mobile={1413} />}>
          <CampusIsland />
        </Suspense>

        <Suspense fallback={<IslandFallback desktop={1395} mobile={2318} />}>
          <AdmissionsIsland />
        </Suspense>

        {/* Guided tour bridge (rx:start-tour from the S1 hero link) */}
        <PlannerTour />

        <ManifestoSection />
      </main>

      <Footer />

      {/* Single bottom-right dock: counselor drawer + direct WhatsApp */}
      <Suspense fallback={null}>
        <FloatingDock />
      </Suspense>
    </div>
  );
}
