import { useTranslation } from 'react-i18next';
import { useInView, usePrefersReducedMotion } from '../hooks/useMotion.js';

/**
 * S3 pain pills on the dark ink-brown band: split headlines bridged by a
 * thin decorative "( )", nine white question chips popping in with a
 * staggered IntersectionObserver reveal (M3, transform/opacity only).
 * Static under prefers-reduced-motion.
 */
export default function PainPillsSection() {
  const { t } = useTranslation();
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView({ threshold: 0.25 });
  const pills = t('s3.pills.list', { returnObjects: true });
  const pillList = Array.isArray(pills) ? pills : [];
  const shown = reduced || inView;

  return (
    <section className="bg-[#3C3B39] text-[#F4F3EF]" data-testid="pain-pills" aria-labelledby="pain-title">
      <div className="dark-band-dots relative">
        {/* vertical thirds hairlines */}
        <div className="pointer-events-none absolute inset-0 mx-auto grid max-w-6xl grid-cols-3" aria-hidden="true">
          <div className="border-r border-[rgba(255,255,255,0.08)]" />
          <div className="border-r border-[rgba(255,255,255,0.08)]" />
          <div />
        </div>

        <div className="relative mx-auto max-w-6xl px-5 py-16 lg:py-24">
          <h2 id="pain-title" className="sr-only">{t('s3.left', '')} {t('s3.right', '')}</h2>

          {/* split headlines bridged by the thin parentheses */}
          <div className="relative grid grid-cols-1 gap-2 sm:gap-1">
            <p className="font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-white">
              {t('s3.left', '')}
            </p>
            <p className="text-right font-display text-[clamp(1.75rem,4.5vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-white">
              {t('s3.right', '')}
            </p>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 select-none font-display text-[clamp(6rem,16vw,13rem)] font-normal leading-none text-[rgba(255,255,255,0.22)] sm:block"
            >
              (&nbsp;)
            </span>
          </div>

          <div
            ref={ref}
            className={`mt-10 flex flex-wrap justify-center gap-3 sm:mt-14 ${shown ? 'pills-in' : ''}`}
            data-testid="pill-row"
          >
            {pillList.map((pill, i) => (
              <span
                key={pill}
                className="pill-pop inline-flex items-center rounded-full bg-white px-[22px] py-3 text-[16px] font-medium leading-tight text-ink"
                style={{ '--pill-index': i }}
              >
                {pill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
