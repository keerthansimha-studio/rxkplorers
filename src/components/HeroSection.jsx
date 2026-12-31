import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import RotatingWord from './RotatingWord.jsx';
import HeroMosaic from './HeroMosaic.jsx';
import CtaCluster from './CtaCluster.jsx';
import { useFxRate } from '../hooks/useFxRate.js';
import { fetchCityWeather } from '../lib/weather.js';

function clockIn(timeZone, now) {
  try {
    return new Intl.DateTimeFormat('en-IN', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
  } catch {
    return '--:--';
  }
}

/**
 * Live corridor status line (S1): IST and MSK clocks, Moscow temperature
 * (Open-Meteo with the calm winter fallback) and the RUB -> INR rate
 * (Exchangerate-API with fallback), in one quiet Geist Mono line. No
 * source-debug labels.
 */
function StatusLine() {
  const { t } = useTranslation();
  const fx = useFxRate();
  const [now, setNow] = useState(() => new Date());
  const [temp, setTemp] = useState(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchCityWeather({ id: 'moscow-status', lat: 55.7558, lon: 37.6173, avgWinterC: -6 }).then((result) => {
      if (cancelled || !Number.isFinite(result.temp)) return;
      setTemp(Math.round(result.temp));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const parts = [
    `${t('s1.cityDelhi', 'New Delhi')} ${clockIn('Asia/Kolkata', now)} IST`,
    `${t('s1.cityMoscow', 'Moscow')} ${clockIn('Europe/Moscow', now)} MSK`
  ];
  if (temp !== null) parts.push(`${t('s1.cityMoscow', 'Moscow')} ${temp > 0 ? '+' : ''}${temp}°C`);
  parts.push(`1 RUB = ₹${fx.rate.toFixed(2)}`);

  return (
    <p className="font-mono text-[13px] tabular-nums text-ink-soft sm:whitespace-nowrap" data-testid="status-line">
      {parts.join('  ·  ')}
    </p>
  );
}

/**
 * S1 asymmetric hero: giant headline with the M1 rotating word, intro
 * paragraph column with the CTA cluster and tour hook, the framed M2
 * mosaic, one quiet mono status line, and the post-hero breather band.
 */
export default function HeroSection() {
  const { t } = useTranslation();
  const words = t('s1.words.list', { returnObjects: true });
  const wordList = Array.isArray(words) ? words : ['budget'];

  function startTour() {
    // Phase 3 tour hook: any future guided-tour implementation can listen
    // for this event; nothing else consumes it today.
    window.dispatchEvent(new CustomEvent('rx:start-tour'));
  }

  return (
    <>
      <section className="bg-notebook-grid" aria-labelledby="hero-title">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 pb-14 pt-12 sm:pt-16 lg:grid-cols-[1fr_370px] lg:gap-14">
          <div>
            <h1
              id="hero-title"
              className="font-display text-[clamp(2.5rem,6vw,5.25rem)] font-normal leading-[1.04] tracking-[-0.02em] text-ink"
              data-testid="hero-headline"
            >
              {t('s1.prefix', 'One plan for your ')}
              <RotatingWord words={wordList} />
              {t('s1.suffix', '')}
            </h1>
          </div>
          <div className="flex flex-col items-start justify-end gap-5 lg:max-w-[370px]">
            <p className="text-[16px] leading-[1.5] text-ink">
              {t('s1.intro', '')}
            </p>
            <CtaCluster href="#costs" testId="hero-cta">
              {t('s1.cta', 'Calculate 6-year cost')}
            </CtaCluster>
            <button
              type="button"
              onClick={startTour}
              data-testid="hero-tour"
              className="inline-flex min-h-[44px] items-center text-[15px] text-ink-soft underline decoration-[rgba(28,28,26,0.3)] underline-offset-4 transition-colors duration-150 hover:text-ink hover:decoration-[#1C1C1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
            >
              {t('s1.tour', 'Take the 30-second tour')}
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-5 pb-16">
          <HeroMosaic />
        </div>

        <div className="mx-auto max-w-6xl px-5 pb-14">
          <StatusLine />
        </div>
      </section>

      {/* Post-hero one-screen breather with the anchored RxK mark */}
      <section
        className="bg-notebook-grid flex min-h-[24vh] items-center justify-center lg:min-h-[45vh]"
        aria-label={t('s1.breatherAria', 'RxKplorers mark')}
        data-testid="breather"
      >
        <span className="grid h-[92px] w-[92px] place-items-center rounded-full bg-coral shadow-[0_8px_24px_rgba(0,0,0,0.14)] sm:h-[120px] sm:w-[120px]">
          <svg viewBox="0 0 24 24" fill="none" stroke="#1C1C1A" strokeWidth="2.4" strokeLinecap="round" className="h-10 w-10 sm:h-14 sm:w-14" aria-hidden="true">
            <path d="M12 4.5a7.5 7.5 0 1 0 7.5 7.5c0-3-2.2-5.2-5-5.2-2.3 0-4.2 1.9-4.2 4.2 0 1.8 1.4 3.2 3.2 3.2" />
          </svg>
        </span>
      </section>
    </>
  );
}
