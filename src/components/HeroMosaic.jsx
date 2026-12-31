import { useEffect, useMemo, useRef, useState } from 'react';
import { usePrefersReducedMotion, useScrollProgress } from '../hooks/useMotion.js';
import { useTranslation } from 'react-i18next';

const ACCENTS = ['#C4F041', '#E8764F', '#BCE6FA', '#A3C2A0', '#E4A657'];
const PAPER_TILE = 'transparent';

// Flat geometric tile variants: quarter-circles, arches, petals, diamonds,
// rounded squares, circles.
const SHAPES = [
  'quarter', 'arch', 'petal', 'diamond', 'rounded', 'circle', 'quarter-r', 'arch-r'
];

function tileStyle(shape) {
  switch (shape) {
    case 'quarter': return { borderRadius: '0 100% 0 0' };
    case 'quarter-r': return { borderRadius: '0 0 100% 0' };
    case 'arch': return { borderRadius: '999px 999px 8px 8px' };
    case 'arch-r': return { borderRadius: '8px 8px 999px 999px' };
    case 'petal': return { borderRadius: '0 999px 0 999px', transform: 'rotate(0deg)' };
    case 'diamond': return { borderRadius: '8px', rotate: '45deg' };
    case 'circle': return { borderRadius: '999px' };
    default: return { borderRadius: '10px' };
  }
}

function LoopMark({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#1C1C1A" strokeWidth="2.4" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M12 4.5a7.5 7.5 0 1 0 7.5 7.5c0-3-2.2-5.2-5-5.2-2.3 0-4.2 1.9-4.2 4.2 0 1.8 1.4 3.2 3.2 3.2" />
    </svg>
  );
}

/**
 * M2 framed mosaic: a fixed-aspect hairline frame with corner registration
 * dots and mono corner labels, filled with flat geometric tiles. Tiles
 * reshuffle positions every ~1000ms (transform transition); scroll progress
 * disperses them downward while the center coral loop mark stays anchored.
 * Static under prefers-reduced-motion.
 */
export default function HeroMosaic() {
  const { t } = useTranslation();
  const frameRef = useRef(null);
  const reduced = usePrefersReducedMotion();
  const scrollProgress = useScrollProgress(frameRef, { disabled: reduced });
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [isWide, setIsWide] = useState(
    () => typeof window === 'undefined' || window.matchMedia('(min-width: 768px)').matches
  );
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsWide(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const cols = isWide ? 6 : 4;
  const rows = 3;
  const tileCount = cols * rows;

  useEffect(() => {
    const element = frameRef.current;
    if (!element) return undefined;
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0].contentRect;
      setSize({ w: rect.width, h: rect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Reshuffle timer: rotates the slot assignment every ~1000ms.
  useEffect(() => {
    if (reduced) return undefined;
    const interval = window.setInterval(() => setTick((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [reduced]);

  // slot -> tile assignment, rotated by tick (deterministic, stable between ticks)
  const assignment = useMemo(() => {
    const slots = Array.from({ length: tileCount }, (_, i) => i);
    const shift = reduced ? 0 : tick % tileCount;
    return slots.map((slot) => (slot + shift) % tileCount);
  }, [tileCount, tick, reduced]);

  // per-tile dispersion direction (downward bias), stable across renders
  const directions = useMemo(() => (
    Array.from({ length: tileCount }, (_, i) => {
      const angle = i * 137.5 * (Math.PI / 180);
      return { dx: Math.cos(angle) * 150, dy: Math.abs(Math.sin(angle)) * 170 + 130 };
    })
  ), [tileCount]);

  const tileW = size.w / cols * 0.76;
  const tileH = size.h / rows * 0.76;

  return (
    <figure className="relative mx-auto w-full max-w-4xl" aria-label={t('s1.mosaicAria', '')}>
      {/* corner labels (outside the frame) */}
      <span className="mono-micro absolute -top-6 left-0 text-[11px]">{t('s1.cornerFees', 'FEES')}</span>
      <span className="mono-micro absolute -top-6 right-0 text-[11px]">{t('s1.cornerFlights', 'FLIGHTS')}</span>
      <span className="mono-micro absolute -bottom-6 left-0 text-[11px]">{t('s1.cornerWinter', 'WINTER')}</span>
      <span className="mono-micro absolute -bottom-6 right-0 text-[11px]">{t('s1.cornerDegrees', 'DEGREES')}</span>

      <div
        ref={frameRef}
        data-testid="hero-mosaic"
        className="relative w-full overflow-hidden border border-[#D8D8D4] aspect-[4/3] sm:aspect-[16/9]"
      >
        {/* corner registration dots */}
        {[
          'left-1 top-1', 'right-1 top-1', 'left-1 bottom-1', 'right-1 bottom-1'
        ].map((pos) => (
          <span key={pos} aria-hidden="true" className={`absolute ${pos} h-1.5 w-1.5 bg-ink`} />
        ))}

        {Array.from({ length: tileCount }, (_, slot) => {
          const tile = assignment[slot];
          const col = slot % cols;
          const row = Math.floor(slot / cols);
          const cx = (col + 0.5) * (size.w / cols);
          const cy = (row + 0.5) * (size.h / rows);
          const shape = SHAPES[tile % SHAPES.length];
          // Three paper tiles breathe between accents (5 accents + paper)
          const fill = tile % 4 === 3 ? PAPER_TILE : ACCENTS[tile % ACCENTS.length];
          const style = tileStyle(shape);
          const dir = directions[tile];
          const p = scrollProgress;
          return (
            <div
              key={slot}
              className="mosaic-tile mosaic-shuffle"
              style={{
                width: `${tileW}px`,
                height: `${tileH}px`,
                transform: `translate3d(${cx - tileW / 2}px, ${cy - tileH / 2}px, 0)`
              }}
            >
              <div
                className="mosaic-inner h-full w-full"
                style={{
                  backgroundColor: fill === 'transparent' ? 'rgba(255,255,255,0.5)' : fill,
                  ...style,
                  transform: reduced
                    ? undefined
                    : `translate3d(${dir.dx * p}px, ${dir.dy * p}px, 0) scale(${1 - 0.3 * p})`,
                  opacity: reduced ? 1 : 1 - 0.55 * p,
                  rotate: style.rotate
                }}
              />
            </div>
          );
        })}

        {/* the persisting center mark */}
        <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2" data-testid="mosaic-mark">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-coral shadow-[0_8px_24px_rgba(0,0,0,0.14)] sm:h-[88px] sm:w-[88px]">
            <LoopMark className="h-8 w-8 sm:h-11 sm:w-11" />
          </span>
        </div>
      </div>
    </figure>
  );
}
