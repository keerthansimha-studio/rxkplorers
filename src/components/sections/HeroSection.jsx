import { Suspense, lazy, useCallback } from 'react';
import { useReveal } from '../../hooks/useReveal.js';
import { useTranslation } from 'react-i18next';
import LiveRussiaProofBar from './LiveRussiaProofBar.jsx';
import { useColleges } from '../../hooks/useColleges.js';

const HeroCanvas = lazy(() => import('../three/HeroCanvas.jsx'));

// Honest approximations shown in the hero summary card; the map section
// carries the full [SAMPLE DATA] flight detail per city.
const FLIGHT_SUMMARY = {
  moscow: '~6h 30m nonstop',
  kazan: '~7h 15m via Moscow',
  'yoshkar-ola': '~7h 30m via Moscow or Kazan',
  'st-petersburg': '~7h 45m via Moscow',
  volgograd: '~7h 50m via Moscow'
};

/**
 * Option-B dark split hero: calm night-navy copy column (48%) with the live
 * IST/MSK/weather corridor readout, and the single hero moment (52%) — the
 * grounded India-to-Russia globe with gold flight arcs. No scroll morph, no
 * floating debris, no debug labels.
 */
export default function HeroSection({ activeCityId, onSelectCity, selectedCity, onWeatherSync }) {
  const { t } = useTranslation();
  const { data: colleges } = useColleges();
  const revealRef = useReveal({ y: 24, stagger: 0.1 });

  const startTour = useCallback(() => {
    window.dispatchEvent(new CustomEvent('rx:start-tour'));
  }, []);

  const summaryCity = selectedCity || null;
  const summaryCount = summaryCity
    ? colleges.filter((item) => item.destinationId === summaryCity.id).length
    : 0;

  function scrollToId(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section id="route" aria-label="India to Russia MBBS corridor" className="relative bg-night text-herotext">
      <div className="mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-[48%_52%]">
        <div ref={revealRef} className="order-2 flex flex-col justify-center gap-6 px-5 pb-10 pt-8 sm:px-10 lg:order-1 lg:py-14">
          <div data-reveal>
            <h1 className="font-display text-[1.375rem] font-bold leading-[1.25] text-herotext sm:text-3xl lg:text-[2rem] lg:leading-[1.22]">
              {t('hero.title')}
            </h1>
            <p className="mt-4 max-w-xl font-body text-base leading-relaxed text-herotext-2">
              {t('hero.sub')}
            </p>
          </div>

          <div data-reveal className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollToId('budget')}
              data-testid="hero-cta-cost"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-yellow px-5 py-2.5 font-body text-sm font-medium text-night transition-colors duration-150 hover:bg-[#d97706] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-herotext"
            >
              {t('hero.ctaCost')}
            </button>
            <button
              type="button"
              onClick={() => scrollToId('eligibility')}
              data-testid="hero-cta-eligibility"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/25 px-5 py-2.5 font-body text-sm font-medium text-herotext transition-colors duration-150 hover:bg-white/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-herotext"
            >
              {t('hero.ctaEligibility')}
            </button>
            <button
              type="button"
              onClick={startTour}
              data-testid="hero-cta-tour"
              className="inline-flex min-h-[44px] items-center px-1 font-body text-sm font-medium text-herotext-2 underline underline-offset-4 transition-colors duration-150 hover:text-herotext focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-herotext"
            >
              {t('hero.ctaTour')}
            </button>
          </div>

          <div data-reveal>
            <LiveRussiaProofBar selectedCity={selectedCity} onWeatherSync={onWeatherSync} />
          </div>
        </div>

        <div className="relative order-1 min-h-[380px] sm:min-h-[460px] lg:order-2 lg:min-h-[600px]">
          <Suspense
            fallback={
              <div className="absolute inset-0 grid grid-cols-1 place-items-center">
                <p className="font-mono text-sm text-herotext-2">Loading the globe…</p>
              </div>
            }
          >
            <HeroCanvas activeCityId={activeCityId} onSelectCity={onSelectCity} />
          </Suspense>

          <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-10 flex justify-start sm:bottom-6 sm:left-6">
            <div className="pointer-events-auto max-w-sm rounded-xl border border-white/12 bg-night-2/85 px-4 py-3 backdrop-blur-sm" data-testid="hero-city-summary">
              {summaryCity ? (
                <>
                  <p className="font-display text-sm font-semibold text-herotext">{summaryCity.name}</p>
                  <p className="mt-1 font-mono text-xs text-herotext-2">
                    {t('hero.summaryFlight', { time: FLIGHT_SUMMARY[summaryCity.id] || 'check current routes' })}
                    {' · '}
                    {t('hero.summaryUniversities', { count: summaryCount })}
                  </p>
                </>
              ) : (
                <p className="font-mono text-xs text-herotext-2">{t('hero.summaryHint')}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
