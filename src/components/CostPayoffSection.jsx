import { useTranslation } from 'react-i18next';
import { GraduationCap, Landmark, Building2, Compass, Plane, ArrowDown, ArrowRight } from 'lucide-react';

const CARDS = [
  { key: 'tuition', square: '#92BDD3', Icon: GraduationCap, offset: 'lg:ml-0' },
  { key: 'capitation', square: '#E8764F', Icon: Landmark, offset: 'lg:ml-10' },
  { key: 'hostel', square: '#E4A657', Icon: Building2, offset: 'lg:ml-4' },
  { key: 'coaching', square: '#A3C2A0', Icon: Compass, offset: 'lg:ml-12' },
  { key: 'travel', square: '#BCE6FA', Icon: Plane, offset: 'lg:ml-6' }
];

function LoopMark({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="#1C1C1A" strokeWidth="2.4" strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M12 4.5a7.5 7.5 0 1 0 7.5 7.5c0-3-2.2-5.2-5-5.2-2.3 0-4.2 1.9-4.2 4.2 0 1.8 1.4 3.2 3.2 3.2" />
    </svg>
  );
}

/**
 * S4 cost payoff: the India-private fee-head grid versus the giant
 * six-year stat, the convergence diagram (dashed circle with rim pills
 * converging into the lime loop mark and the honest Russia card), and the
 * full-width lime CTA band.
 */
export default function CostPayoffSection() {
  const { t } = useTranslation();

  return (
    <section aria-labelledby="costs-overview-title" className="mx-auto max-w-6xl px-5 py-16 lg:py-24" data-testid="cost-payoff">
      <h2
        id="costs-overview-title"
        className="max-w-3xl font-display text-[clamp(2rem,4.5vw,3.5rem)] font-medium leading-[1.1] tracking-[-0.01em] text-ink"
      >
        {t('s4.title', '')}
      </h2>

      {/* Asymmetric grid: staggered fee-head cards vs giant stat */}
      <div className="bg-notebook-grid mt-8 rounded-2xl border border-hairline p-5 sm:p-8 lg:grid lg:grid-cols-[1.2fr_1fr] lg:gap-10">
        <div className="grid grid-cols-1 gap-4">
          {CARDS.map(({ key, square, Icon, offset }) => (
            <div key={key} className={`card-paper lg:w-[88%] ${offset}`} data-testid={`cost-${key}`}>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 h-4 w-4 shrink-0 rounded-[4px]" style={{ backgroundColor: square }} aria-hidden="true" />
                <div className="flex-1">
                  <p className="flex items-center gap-2 font-display text-[17px] font-medium text-ink">
                    {t(`s4.${key}`, '')}
                    <Icon size={18} strokeWidth={1.5} className="text-ink-soft" aria-hidden="true" />
                  </p>
                  <p className="mt-1 font-display text-[24px] font-bold tabular-nums tracking-[-0.01em] text-ink">
                    {t(`s4.${key}Range`, '')}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col justify-center lg:mt-0">
          <p className="mono-micro">{t('s4.feeHeads', '5+ FEE HEADS')}</p>
          <p
            className="mt-3 font-display font-bold tabular-nums tracking-[-0.02em] text-ink"
            data-testid="india-stat"
          >
            <span className="text-[30px] font-medium sm:text-[34px]">₹</span>
            <span className="text-[56px] leading-[1.05] sm:text-[68px] lg:text-[76px]">60L</span>
            <span className="text-[30px] font-medium sm:text-[34px]"> – </span>
            <span className="text-[30px] font-medium sm:text-[34px]">₹</span>
            <span className="text-[56px] leading-[1.05] sm:text-[68px] lg:text-[76px]">1.1Cr</span>
            <sup className="text-[26px] font-medium sm:text-[32px]">⁺</sup>
          </p>
          <p className="mt-2 font-display text-[26px] font-medium text-ink-soft sm:text-[30px]">
            {t('s4.overSix', '')}
          </p>
        </div>
      </div>

      {/* Convergence diagram */}
      <div className="mt-16 lg:mt-24" data-testid="convergence">
        <div className="grid grid-cols-1 gap-2 sm:gap-1">
          <p className="font-display text-[clamp(1.4rem,3vw,2rem)] font-medium leading-tight tracking-[-0.01em] text-ink">
            {t('s4.convLeft', '')}
          </p>
          <p className="font-display text-right font-display text-[clamp(1.4rem,3vw,2rem)] font-medium leading-tight tracking-[-0.01em] text-ink">
            {t('s4.convRight', '')}
          </p>
        </div>

        <div className="mt-10 flex flex-col items-center gap-6 lg:flex-row lg:justify-center lg:gap-8">
          {/* dashed circle with four rim pills */}
          <div className="relative h-[240px] w-[240px] shrink-0" aria-hidden="true">
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#1C1C1A]" />
            {[
              { key: 'rimTuition', pos: 'left-1/2 top-0 -translate-x-1/2 -translate-y-1/2' },
              { key: 'rimHostel', pos: 'right-0 top-1/2 -translate-y-1/2 translate-x-1/2' },
              { key: 'rimCapitation', pos: 'left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2' },
              { key: 'rimMess', pos: 'left-0 top-1/2 -translate-y-1/2 -translate-x-1/2' }
            ].map(({ key, pos }) => (
              <span
                key={key}
                className={`absolute ${pos} inline-flex whitespace-nowrap rounded-full border border-hairline bg-white px-4 py-2 text-[13px] font-medium text-ink shadow-[0_2px_8px_rgba(0,0,0,0.05)]`}
              >
                {t(`s4.${key}`, '')}
              </span>
            ))}
          </div>

          <ArrowRight size={20} strokeWidth={1.5} className="hidden shrink-0 text-ink lg:block" aria-hidden="true" />
          <ArrowDown size={20} strokeWidth={1.5} className="shrink-0 text-ink lg:hidden" aria-hidden="true" />

          <span className="grid h-[120px] w-[120px] shrink-0 place-items-center rounded-[28px] bg-lime shadow-[0_8px_24px_rgba(0,0,0,0.08)]" data-testid="lime-mark">
            <LoopMark className="h-14 w-14" />
          </span>

          <ArrowRight size={20} strokeWidth={1.5} className="hidden shrink-0 text-ink lg:block" aria-hidden="true" />
          <ArrowDown size={20} strokeWidth={1.5} className="shrink-0 text-ink lg:hidden" aria-hidden="true" />

          <div className="card-paper max-w-xs text-center" data-testid="russia-card">
            <p className="font-display text-[17px] font-medium text-ink">{t('s4.russiaName', '')}</p>
            <p className="mt-1 font-display text-[30px] font-bold tabular-nums tracking-[-0.01em] text-ink">
              {t('s4.russiaRange', '')}
            </p>
            <p className="mt-1 text-[14px] leading-snug text-ink-soft">{t('s4.russiaNote', '')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Full-width lime CTA band (S4 close): ink text on #C4F041, ink pill CTA.
 */
export function LimeBand() {
  const { t } = useTranslation();
  return (
    <section className="px-5 py-10 sm:px-7" aria-labelledby="lime-title" data-testid="lime-band">
      <div className="mx-auto max-w-6xl rounded-[24px] bg-lime px-6 py-12 text-ink sm:px-12 sm:py-14">
        <h2 id="lime-title" className="max-w-2xl font-display text-[clamp(1.9rem,4vw,3rem)] font-medium leading-[1.12] tracking-[-0.01em]">
          {t('s4.limeTitle', '')}
        </h2>
        <p className="mt-4 max-w-xl text-[16px] leading-[1.5] text-ink">
          {t('s4.limeBody', '')}
        </p>
        <div className="mt-7">
          <a
            href="#costs"
            data-testid="lime-cta"
            className="group inline-flex rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
          >
            <span className="inline-flex items-center rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition-colors duration-150 group-hover:bg-[#2A2A26]">
              {t('s4.limeCta', '')}
            </span>
            <span
              aria-hidden="true"
              className="ml-2 inline-grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition-colors duration-150 group-hover:bg-[#2A2A26]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <path d="M7 17 17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
