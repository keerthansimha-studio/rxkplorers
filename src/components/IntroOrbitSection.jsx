import { useTranslation } from 'react-i18next';
import {
  IndianRupee, Plane, Thermometer, Stamp, BookOpen, Stethoscope, ClipboardCheck, Calendar
} from 'lucide-react';

const BADGES = [IndianRupee, Plane, Thermometer, Stamp, BookOpen, Stethoscope, ClipboardCheck, Calendar];

function LoopMark({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#1C1C1A" strokeWidth="2.4" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M12 4.5a7.5 7.5 0 1 0 7.5 7.5c0-3-2.2-5.2-5-5.2-2.3 0-4.2 1.9-4.2 4.2 0 1.8 1.4 3.2 3.2 3.2" />
    </svg>
  );
}

/**
 * S2 "What is RxKplorers": statement copy with the rotated Caveat eyebrow
 * beside the orbit cluster — a coral loop mark circled by eight geometric
 * badges (transform-only rotation, glyphs counter-rotated so they stay
 * upright; static under prefers-reduced-motion).
 */
export default function IntroOrbitSection() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto max-w-6xl overflow-x-clip px-5 py-16 lg:py-24" aria-labelledby="intro-title" data-testid="intro-orbit">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_auto] lg:gap-16">
        <div>
          <p className="script-eyebrow">{t('s2.eyebrow', 'What is RxKplorers')}</p>
          <h2
            id="intro-title"
            className="mt-4 max-w-2xl font-display text-[clamp(1.9rem,4.5vw,2.75rem)] font-normal leading-[1.15] tracking-[-0.01em] text-ink"
          >
            {t('s2.statement', '')}
          </h2>
          <p className="mt-5 max-w-xl text-[16px] leading-[1.5] text-ink-soft">
            {t('s2.side', '')}
          </p>
        </div>

        <div className="relative mx-auto h-[264px] w-[264px] sm:h-[340px] sm:w-[340px]" data-testid="orbit-cluster" role="img" aria-label={t('s2.orbitAria', '')}>
          {/* orbital ring */}
          <div className="absolute inset-3 rounded-full border border-hairline" aria-hidden="true" />
          {/* rotating badge ring */}
          <div className="orbit-ring absolute inset-0" aria-hidden="true">
            {BADGES.map((Icon, i) => {
              const angle = (i / BADGES.length) * 360 * (Math.PI / 180);
              const left = 50 + Math.cos(angle) * 42;
              const top = 50 + Math.sin(angle) * 42;
              return (
                <div
                  key={i}
                  className="orbit-badge absolute h-11 w-11 sm:h-12 sm:w-12"
                  style={{ left: `${left}%`, top: `${top}%` }}
                >
                  <span className="grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-hairline bg-white sm:h-12 sm:w-12 shadow-[0_4px_14px_rgba(0,0,0,0.06)]">
                    <Icon size={18} strokeWidth={1.5} className="text-ink" aria-hidden="true" />
                  </span>
                </div>
              );
            })}
          </div>
          {/* center mark */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <span className="grid h-[88px] w-[88px] place-items-center rounded-full bg-coral shadow-[0_8px_24px_rgba(0,0,0,0.14)]">
              <LoopMark className="h-11 w-11" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
