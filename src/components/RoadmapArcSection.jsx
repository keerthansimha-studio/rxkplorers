import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { usePrefersReducedMotion, useScrollProgress } from '../hooks/useMotion.js';

const TILTS = [-6, 3, -3, 6];
const ACCENTS = ['bg-steel', 'bg-amber', 'bg-sage', 'bg-coral'];

// Clock-bezel tick arc: subtle ink/faint ticks along a huge circle whose
// top edge spans the card grid. Pure SVG, aria-hidden, desktop-only.
function ArcTicks() {
  const CX = 650;
  const CY = 1460;
  const R = 1150;
  const ticks = [];
  for (let deg = -40; deg <= 40; deg += 2) {
    const a = (deg * Math.PI) / 180;
    const dirX = Math.sin(a);
    const dirY = -Math.cos(a);
    const major = deg % 10 === 0;
    const len = major ? 22 : 10;
    const x1 = CX + R * dirX;
    const y1 = CY + R * dirY;
    const x2 = CX + (R + len) * dirX;
    const y2 = CY + (R + len) * dirY;
    ticks.push(
      <line
        key={deg}
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={major ? '#1C1C1A' : '#9E9E96'}
        strokeWidth={major ? 2 : 1.5}
        opacity={major ? 0.65 : 0.8}
      />
    );
  }
  const arcR = R + 36;
  const arc = (deg) => `${CX + arcR * Math.sin((deg * Math.PI) / 180)},${CY + arcR * -Math.cos((deg * Math.PI) / 180)}`;
  return (
    <svg viewBox="0 0 1300 430" className="pointer-events-none absolute left-1/2 top-10 hidden w-[1300px] max-w-none -translate-x-1/2 lg:block" aria-hidden="true">
      {ticks}
      <path
        d={`M ${arc(-40)} A ${arcR} ${arcR} 0 0 1 ${arc(40)}`}
        fill="none" stroke="#9E9E96" strokeWidth="1.5" strokeDasharray="2 10"
      />
    </svg>
  );
}

/**
 * S7 roadmap (M6): four accent cards whose tilt (-6/+3/-3/+6 deg) ramps in
 * with scroll progress over the dotted tick-arc bezel. Mobile and
 * prefers-reduced-motion render a clean 0deg vertical grid. Numerals, tag
 * and status badge are ink (axe-core evaluates aria-hidden text, so white
 * on accent panels would fail AA).
 */
export default function RoadmapArcSection() {
  const { t } = useTranslation();
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef(null);
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window === 'undefined' || window.matchMedia('(min-width: 1024px)').matches
  );

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const progress = useScrollProgress(sectionRef, { disabled: reduced || !isDesktop });

  const cards = t('s7.cards.list', { returnObjects: true });
  const cardList = Array.isArray(cards) ? cards : [];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip py-16 lg:py-28"
      aria-labelledby="roadmap-title"
      data-testid="roadmap"
    >
      <div className="mx-auto max-w-6xl px-5">
        <p className="script-eyebrow">{t('s7.eyebrow', '')}</p>
        <h2
          id="roadmap-title"
          className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-ink"
        >
          {t('s7.title', '')}
        </h2>
      </div>

      <div className="relative mx-auto mt-12 max-w-6xl px-5 lg:mt-24">
        <ArcTicks />
        <div className="relative grid gap-6 lg:grid-cols-2 lg:gap-x-28 lg:gap-y-16">
          {cardList.map((items, i) => (
            <article
              key={i}
              data-testid={`roadmap-card-${i}`}
              className={`relative overflow-hidden rounded-[20px] p-6 sm:p-7 ${ACCENTS[i % ACCENTS.length]}`}
              style={
                isDesktop && !reduced
                  ? { transform: `rotate(${(TILTS[i % TILTS.length] * progress).toFixed(3)}deg)` }
                  : undefined
              }
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full border border-[rgba(28,28,26,0.45)] px-3 py-1 font-mono text-[11px] tracking-[0.08em] text-ink">
                  {t('s7.planTag', '')}
                </span>
                <span className="font-script text-[24px] leading-none text-ink">
                  {i < 2 ? t('s7.statusLive', '') : t('s7.statusNext', '')}
                </span>
              </div>
              <div className="mt-1 flex justify-end overflow-hidden" aria-hidden="true">
                <span className="select-none font-display text-[104px] font-bold leading-[0.82] tabular-nums tracking-[-0.03em] text-ink">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <ul className="mt-2 space-y-2">
                {(Array.isArray(items) ? items : []).map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[15px] leading-snug text-ink">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[2px] bg-ink" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
