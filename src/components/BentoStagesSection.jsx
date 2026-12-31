import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ClipboardCheck, ListChecks, ShieldAlert, Calculator, MapPin, ArrowLeftRight,
  Mail, Stamp, Stethoscope, Snowflake, UtensilsCrossed, FileDown
} from 'lucide-react';
import { usePrefersReducedMotion } from '../hooks/useMotion.js';

const ICONS = [
  ClipboardCheck, ListChecks, ShieldAlert,
  Calculator, MapPin, ArrowLeftRight,
  Mail, Stamp, Stethoscope,
  Snowflake, UtensilsCrossed, FileDown
];

const TILE_ACCENTS = [
  'bg-steel', 'bg-sky', 'bg-sage',
  'bg-lime', 'bg-paper-alt', 'bg-amber',
  'bg-sky', 'bg-sage', 'bg-steel',
  'bg-amber', 'bg-lime', 'bg-coral'
];

const STAGE_TILES = 3; // tiles per stage group

/**
 * S6 bento (M5): a sticky stage rail on the left and four stage groups of
 * flat single-accent tiles on the right. The rail syncs to the groups via
 * an IntersectionObserver center-band (no scroll listeners); clicking a
 * stage scrolls to its group. Reduced-motion keeps the pills legible and
 * uses instant jumps.
 */
export default function BentoStagesSection() {
  const { t } = useTranslation();
  const reduced = usePrefersReducedMotion();
  const [activeStage, setActiveStage] = useState(0);
  const groupRefs = useRef([]);

  const stages = t('s6.stages.list', { returnObjects: true });
  const stageList = Array.isArray(stages) ? stages : [];
  const tiles = t('s6.tiles.list', { returnObjects: true });
  const tileList = Array.isArray(tiles) ? tiles : [];

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-stage-index'));
            setActiveStage((prev) => (prev === index ? prev : index));
          }
        }
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
    );
    groupRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  function goToStage(i) {
    const el = groupRefs.current[i];
    if (!el) return;
    setActiveStage(i); // explicit intent wins; IO keeps syncing on free scroll
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }

  return (
    <section className="py-16 lg:py-24" aria-labelledby="bento-title" data-testid="bento">
      <div className="mx-auto max-w-6xl px-5">
        <p className="script-eyebrow">{t('s6.eyebrow', '')}</p>
        <h2
          id="bento-title"
          className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-ink"
        >
          {t('s6.title', '')}
        </h2>
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl grid-cols-1 gap-10 px-5 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start" data-testid="stage-rail" aria-label={t('s6.railAria', '')}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            {stageList.map((stage, i) => (
              <button
                key={stage.name}
                type="button"
                onClick={() => goToStage(i)}
                aria-current={activeStage === i ? 'true' : undefined}
                data-testid={`stage-pill-${i}`}
                className={`flex items-center gap-4 rounded-[16px] border p-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] ${
                  activeStage === i
                    ? 'border-ink bg-ink text-[#F4F3EF]'
                    : 'border-hairline bg-white text-ink hover:border-ink'
                }`}
              >
                <span className={`font-mono text-[12px] ${activeStage === i ? 'text-[#F4F3EF]' : 'text-ink-soft'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex-1">
                  <span className="block font-mono text-[12px] uppercase tracking-[0.08em]">{stage.name}</span>
                  <span className={`block font-script text-[20px] leading-tight ${activeStage === i ? 'text-[#F4F3EF]' : 'text-ink'}`}>
                    {stage.tagline}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </aside>

        <div className="lg:col-span-8" data-testid="stage-groups">
          {stageList.map((stage, s) => (
            <div
              key={stage.name}
              ref={(el) => { groupRefs.current[s] = el; }}
              data-stage-index={s}
              className="scroll-mt-28 border-t border-hairline py-8 first:border-t-0 first:pt-0"
              data-testid={`stage-group-${s}`}
            >
              <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="mono-micro">{stage.name}</span>
                <span className="font-script text-[20px] leading-none text-ink">{stage.tagline}</span>
              </header>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {tileList.slice(s * STAGE_TILES, s * STAGE_TILES + STAGE_TILES).map((title, ti) => {
                  const index = s * STAGE_TILES + ti;
                  const Icon = ICONS[index % ICONS.length];
                  return (
                    <div
                      key={title}
                      data-testid={`bento-tile-${index}`}
                      className={`flex min-h-[112px] flex-col justify-between gap-4 rounded-[16px] p-4 ${TILE_ACCENTS[index % TILE_ACCENTS.length]}`}
                    >
                      <span className="grid h-10 w-10 place-items-center rounded-[12px] bg-white/55 text-ink">
                        <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                      </span>
                      <span className="text-[14px] font-medium leading-snug text-ink">{title}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
