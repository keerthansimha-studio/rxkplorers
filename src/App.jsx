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

// Capture ?src= before any quote URL replaceState can strip the parameter.
setUtmSource(captureUtmSource());

initMonitoring();

const ANCHOR_IDS = ['costs', 'compare', 'cities', 'eligibility', 'admissions'];

/**
 * Loopsii v3 shell: S1 hero + mosaic, S2 intro + orbit, S3 pain pills,
 * S4 cost payoff + lime band, S5 toolkit stack, S6 bento + stage rail,
 * S7 roadmap arc, S9 fee guide, S10 FAQ, quiet placeholder anchors for
 * the Phase 3 islands, S11 manifesto, S12 footer.
 *
 * S8 (reviews policy) is env-gated: it renders ONLY when
 * ENV.REVIEWS_WIDGET_ID (src/config/env.js) is configured. The variable
 * ships empty by default, so the section is omitted completely — no
 * placeholder slots, no fabricated testimonials.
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

        {/* S5 toolkit sticky stacking carousel (M4) */}
        <ToolkitCarouselSection />

        {/* S6 bento grid + sticky stage rail (M5) */}
        <BentoStagesSection />

        {/* S7 roadmap arc (M6) */}
        <RoadmapArcSection />

        {/* S8 renders here only with a configured review widget ID (see env.js) */}

        {/* S9 fee guide card */}
        <FeeGuideSection />

        {/* S10 sticky FAQ accordion (M8) */}
        <FaqSection />

        {/* Placeholder anchor slots — Phase 3 interactive islands mount here */}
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
