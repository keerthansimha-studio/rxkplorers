import { useTranslation } from 'react-i18next';
import { useInView, usePrefersReducedMotion } from '../hooks/useMotion.js';

// Alternating horizontal offsets (desktop); safe zero-overflow on mobile.
const OFFSETS = [
  'lg:translate-x-0',
  'lg:translate-x-[10%]',
  'lg:translate-x-[5%]',
  'lg:translate-x-[18%]'
];

/**
 * S11 manifesto (M9): four huge display lines revealed one at a time via
 * IntersectionObserver (opacity + translateY only). Fully visible
 * immediately under prefers-reduced-motion.
 */
export default function ManifestoSection() {
  const { t } = useTranslation();
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView({ threshold: 0.35 });
  const lines = t('s11.lines.list', { returnObjects: true });
  const lineList = Array.isArray(lines) ? lines : [];

  return (
    <section className="overflow-hidden bg-paper py-16 lg:py-28" aria-label={t('s11.aria', 'Manifesto')} data-testid="manifesto">
      <div ref={ref} className="mx-auto max-w-6xl px-5">
        {lineList.map((line, i) => (
          <p
            key={line}
            className={`manifesto-line font-display text-[clamp(2.5rem,8vw,6.875rem)] font-semibold leading-[1.06] tracking-[-0.02em] text-ink ${OFFSETS[i % OFFSETS.length]} ${
              (reduced || inView) ? 'is-in' : ''
            }`}
            style={reduced ? undefined : { transitionDelay: `${i * 140}ms` }}
            data-testid={`manifesto-${i}`}
          >
            {line}
          </p>
        ))}
      </div>
    </section>
  );
}
