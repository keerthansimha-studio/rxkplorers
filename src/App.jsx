import { useTranslation } from 'react-i18next';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import CtaCluster from './components/CtaCluster.jsx';
import { useLenis } from './hooks/useLenis.js';
import { initMonitoring } from './config/monitoring.js';
import './i18n/index.js';
import { captureUtmSource } from './lib/leadPipeline.js';
import { setUtmSource } from './lib/sessionBrief.js';

// Capture ?src= before any quote URL replaceState can strip the parameter.
setUtmSource(captureUtmSource());

initMonitoring();

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]';

const PLACEHOLDERS = [
  { id: 'costs', label: 'Costs', line: 'The six-year cost calculator returns here with the live RUB to INR rate.' },
  { id: 'compare', label: 'Compare', line: 'India private versus Russia government, row by row.' },
  { id: 'cities', label: 'Cities', line: 'Moscow, Kazan, Yoshkar-Ola, St. Petersburg and Volgograd with live weather.' },
  { id: 'eligibility', label: 'Eligibility', line: 'The four NMC baseline checks with the document readiness checklist.' },
  { id: 'admissions', label: 'Admissions', line: 'Counseling call, document evaluation and the parent portal desk.' }
];

/**
 * Phase 0 shell: the Loopsii paper workspace with the type specimens and
 * placeholder anchor sections. Data, config, i18n, serverless and library
 * files stay preserved for Phase 3 wiring.
 */
export default function App() {
  useLenis();
  const { t } = useTranslation();

  return (
    <div id="top" className="min-h-screen bg-paper text-ink">
      <Navbar />

      <main>
        {/* Hero specimen on the notebook grid */}
        <section className="bg-notebook-grid" aria-labelledby="shell-title">
          <div className="mx-auto max-w-6xl px-5 pb-16 pt-14 sm:pt-20">
            <p className="script-eyebrow">planned in the open, with parents</p>
            <h1
              id="shell-title"
              className="mt-4 max-w-3xl font-display text-[30px] font-medium leading-[1.1] tracking-[-0.02em] text-ink [text-wrap:balance] sm:text-[40px] lg:text-[56px] lg:leading-[1.06]"
            >
              {t('hero.title', 'MBBS in Russia, planned in the open')}
            </h1>
            <p className="mt-5 max-w-xl text-[16px] leading-[1.5] text-ink-soft">
              {t('hero.sub', 'Compare NMC-aligned government universities, total 6-year tuition and hostel budgets in INR, and live city conditions before you apply.')}
            </p>
            <div className="mt-7">
              <CtaCluster href="#eligibility" testId="shell-cta">
                {t('nav.ctaEligibility', 'Check eligibility')}
              </CtaCluster>
            </div>
          </div>
        </section>

        {/* Type verification specimens */}
        <section aria-label="Type specimens" className="mx-auto max-w-6xl px-5 py-10">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="card-paper" data-testid="specimen-display">
              <p className="mono-micro">Display · Schibsted Grotesk 400–500</p>
              <p className="mt-3 font-display text-[26px] font-medium leading-tight tracking-[-0.02em] text-ink">
                Six-year costs, in the open
              </p>
            </div>
            <div className="card-paper" data-testid="specimen-script">
              <p className="mono-micro">Script · Caveat 600, tilted</p>
              <p className="script-eyebrow script-eyebrow--tilt-r mt-3 text-[26px]">one honest number</p>
            </div>
            <div className="card-paper" data-testid="specimen-mono">
              <p className="mono-micro">Micro · Geist Mono 11 / 0.08em</p>
              <p className="mono-micro mt-3 text-ink">Verified weekly · ₹1,20,000 · 48px grid</p>
            </div>
          </div>
        </section>

        {/* Placeholder anchor sections so navigation works cleanly */}
        <section aria-label="Section anchors" className="mx-auto max-w-6xl px-5 pb-16">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {PLACEHOLDERS.map(({ id, label, line }) => (
              <section key={id} id={id} className="card-paper scroll-mt-24" data-testid={`anchor-${id}`}>
                <p className="mono-micro">{label}</p>
                <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink">{line}</p>
              </section>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
