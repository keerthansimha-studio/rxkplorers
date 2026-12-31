import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePrefersReducedMotion } from '../hooks/useMotion.js';

// Sticky stack geometry (desktop only): the first card pins 112px below the
// viewport top (aligned with the other sticky rails), each following card
// 26px lower so the previous cards' top edges peek behind the active one.
const STICKY_BASE = 112;
const STICKY_STEP = 26;
const NAV_OFFSET = 88;

const ACCENTS = ['bg-steel', 'bg-lime', 'bg-amber', 'bg-sky', 'bg-sage', 'bg-coral'];
const TARGETS = ['#costs', '#compare', '#eligibility', '#cities', '#eligibility', '#admissions'];
const UNI_PILLS = ['Mari State', 'Kazan', 'Orenburg'];

/* Flat geometric/UI mockups (decorative, aria-hidden): real UI patterns,
   honest numbers from the site itself, no screenshots, no sample tags. */

function MockupBudget({ mock }) {
  const segs = [
    { frac: 0.4, color: '#92BDD3' },
    { frac: 0.22, color: '#E4A657' },
    { frac: 0.14, color: '#A3C2A0' },
    { frac: 0.24, color: '#E8764F' }
  ];
  const C = 2 * Math.PI * 44;
  let acc = 0;
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {UNI_PILLS.map((name, i) => (
          <span
            key={name}
            className={`rounded-full px-2.5 py-1 text-[12px] font-medium ${
              i === 0 ? 'bg-ink text-[#F4F3EF]' : 'border border-hairline text-ink-soft'
            }`}
          >
            {name}
          </span>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-5">
        <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0">
          {segs.map((s) => {
            const dash = `${s.frac * C} ${C - s.frac * C}`;
            const offset = -acc * C;
            acc += s.frac;
            return (
              <circle
                key={s.color}
                cx="60" cy="60" r="44" fill="none"
                stroke={s.color} strokeWidth="16"
                strokeDasharray={dash} strokeDashoffset={offset}
                transform="rotate(-90 60 60)"
              />
            );
          })}
          <text x="60" y="66" textAnchor="middle" fontSize="17" fontWeight="700" fill="#1C1C1A">₹24L</text>
        </svg>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft">{mock.totalLabel}</p>
          <p className="mt-1.5 inline-block rounded-full bg-lime px-2.5 py-1 font-mono text-[12px] font-medium text-ink">
            {mock.rubRate}
          </p>
        </div>
      </div>
    </div>
  );
}

function MockupCompare({ mock }) {
  return (
    <div className="relative grid grid-cols-2">
      <div className="py-1 pr-5">
        <p className="font-display text-[22px] font-bold tabular-nums tracking-[-0.01em] text-ink">₹75L+</p>
        <p className="mt-1 text-[12px] leading-snug text-ink-soft">{mock.compareA}</p>
      </div>
      <div className="border-l border-dashed border-hairline py-1 pl-5">
        <p className="font-display text-[22px] font-bold tabular-nums tracking-[-0.01em] text-ink">₹24L</p>
        <p className="mt-1 text-[12px] leading-snug text-ink-soft">{mock.compareB}</p>
      </div>
      <span className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink text-white shadow-[0_2px_8px_rgba(28,28,26,0.25)]">
        <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
          <path d="M9 7 5 12l4 5" />
          <path d="m15 7 4 5-4 5" />
        </svg>
      </span>
    </div>
  );
}

function MockupEligibility({ mock }) {
  const fields = Array.isArray(mock.fields?.list) ? mock.fields.list : [];
  const values = Array.isArray(mock.fieldValues?.list) ? mock.fieldValues.list : [];
  return (
    <div>
      {fields.map((field, i) => (
        <div key={field} className={`flex items-center justify-between gap-3 py-2 ${i > 0 ? 'border-t border-hairline' : ''}`}>
          <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-soft">{field}</span>
          <span className="rounded-md bg-paper-alt px-2 py-0.5 font-display text-[13px] font-semibold text-ink">{values[i]}</span>
        </div>
      ))}
      <p className="mt-3 w-fit rounded-full bg-sage-ink px-3 py-1 text-[12px] font-medium text-white">{mock.eligible}</p>
    </div>
  );
}

function MockupCorridor({ mock }) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="shrink-0 rounded-full border border-hairline px-2.5 py-1 font-mono text-[11px] text-ink">{mock.corridorFrom}</span>
        <span className="relative h-px flex-1 border-t border-dashed border-[#9E9E96]" aria-hidden="true">
          {[0, 25, 50, 75, 100].map((left) => (
            <span key={left} className="absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-coral" style={{ left: `${left}%` }} />
          ))}
        </span>
        <svg viewBox="0 0 24 24" fill="none" stroke="#1C1C1A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0">
          <path d="M2 12h19" />
          <path d="m14 6 6 6-6 6" />
        </svg>
      </div>
      <div className="mt-3 flex gap-1.5">
        <span className="rounded-full bg-paper-alt px-2.5 py-1 font-mono text-[11px] text-ink">{mock.temp}</span>
        <span className="rounded-full bg-paper-alt px-2.5 py-1 font-mono text-[11px] text-ink">{mock.flight}</span>
      </div>
    </div>
  );
}

function MockupTraps({ mock }) {
  return (
    <ul className="space-y-2.5">
      {[mock.trap1, mock.trap2].map((item) => (
        <li key={item} className="flex items-center gap-2.5 border-b border-hairline pb-2.5 last:border-b-0 last:pb-0">
          <svg viewBox="0 0 24 24" fill="none" stroke="#0F6E57" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <span className="text-[14px] font-medium text-ink">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function MockupDocs({ mock }) {
  return (
    <div>
      <p className="font-display text-[16px] font-semibold text-ink">{mock.docsProgress}</p>
      <div className="mt-2.5 flex gap-1.5">
        {[0, 1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={`h-2.5 w-2.5 rounded-[3px] ${n < 3 ? 'bg-ink' : 'border border-hairline bg-white'}`} />
        ))}
      </div>
      <p className="mt-3 inline-block rounded-full border border-hairline px-2.5 py-1 font-mono text-[11px] text-ink-soft">
        {mock.savedLocally}
      </p>
    </div>
  );
}

const MOCKS = [MockupBudget, MockupCompare, MockupEligibility, MockupCorridor, MockupTraps, MockupDocs];

/**
 * S5 toolkit (M4): six split cards in a sticky stacking flow on desktop —
 * each card pins with a stepped top offset so earlier cards peek behind —
 * with a live Caveat counter, accessible prev/next and numbered indicator
 * buttons. Mobile and prefers-reduced-motion render a clean static stack.
 * Active tracking is rAF-throttled rect measurement; no layout writes.
 */
export default function ToolkitCarouselSection() {
  const { t } = useTranslation();
  const reduced = usePrefersReducedMotion();
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window === 'undefined' || window.matchMedia('(min-width: 1024px)').matches
  );
  const [active, setActive] = useState(0);
  const slideRefs = useRef([]);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktop(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const pinning = isDesktop && !reduced;

  useEffect(() => {
    let rafId = 0;
    let ticking = false;
    function measure() {
      ticking = false;
      let next = 0;
      slideRefs.current.forEach((el, i) => {
        if (!el) return;
        const top = el.getBoundingClientRect().top;
        const threshold = pinning ? STICKY_BASE + i * STICKY_STEP + 8 : window.innerHeight * 0.5;
        if (top <= threshold) next = i;
      });
      setActive((prev) => (prev === next ? prev : next));
    }
    function onScroll() {
      if (ticking) return;
      ticking = true;
      rafId = window.requestAnimationFrame(measure);
    }
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pinning]);

  function goTo(i) {
    const el = slideRefs.current[i];
    if (!el) return;
    const offset = pinning ? STICKY_BASE + i * STICKY_STEP : NAV_OFFSET;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - offset - 4,
      behavior: reduced ? 'auto' : 'smooth'
    });
  }

  const slides = t('s5.slides.list', { returnObjects: true });
  const slideList = Array.isArray(slides) ? slides : [];
  const mock = t('s5.mock', { returnObjects: true }) || {};

  return (
    <section className="bg-notebook-grid py-16 lg:py-24" aria-labelledby="toolkit-title" data-testid="toolkit">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="script-eyebrow">{t('s5.eyebrow', '')}</p>
            <h2
              id="toolkit-title"
              className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-ink"
            >
              {t('s5.title', '')}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <p
              className="font-script text-[30px] leading-none text-ink"
              aria-live="polite"
              data-testid="toolkit-counter"
            >
              <span className="sr-only">{t('s5.counterAria', { n: active + 1 })}</span>
              <span aria-hidden="true">{active + 1}/6</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goTo(Math.max(0, active - 1))}
                aria-label={t('s5.prev', '')}
                data-testid="toolkit-prev"
                className="grid h-11 w-11 place-items-center rounded-full border border-hairline bg-white text-ink transition-colors duration-150 hover:bg-paper-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
              >
                <ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goTo(Math.min(slideList.length - 1, active + 1))}
                aria-label={t('s5.next', '')}
                data-testid="toolkit-next"
                className="grid h-11 w-11 place-items-center rounded-full border border-hairline bg-white text-ink transition-colors duration-150 hover:bg-paper-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
              >
                <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center gap-1.5" data-testid="toolkit-indicators">
              {slideList.map((slide, i) => (
                <button
                  key={slide.title}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={t('s5.indicatorAria', { n: i + 1 })}
                  aria-current={active === i ? 'true' : undefined}
                  className={`grid h-11 min-w-[44px] place-items-center rounded-full border font-mono text-[12px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] ${
                    active === i
                      ? 'border-ink bg-ink text-[#F4F3EF]'
                      : 'border-hairline bg-white text-ink-soft hover:border-ink'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div
        className="mx-auto mt-10 max-w-6xl px-5 lg:mt-14"
        role="group"
        aria-label={t('s5.stackAria', '')}
        data-testid="toolkit-stack"
      >
        {slideList.map((slide, i) => {
          const Mock = MOCKS[i % MOCKS.length];
          return (
            <div
              key={slide.title}
              ref={(el) => { slideRefs.current[i] = el; }}
              className={pinning ? 'sticky' : ''}
              style={pinning ? { top: `${STICKY_BASE + i * STICKY_STEP}px` } : undefined}
            >
              <article
                data-testid={`tool-slide-${i}`}
                className="card-paper mb-10 grid grid-cols-1 overflow-hidden rounded-[20px] border border-hairline shadow-[0_10px_30px_rgba(28,28,26,0.06)] last:mb-0 lg:min-h-[430px] lg:grid-cols-2"
              >
                <div className="flex flex-col justify-center gap-4 p-7 sm:p-9">
                  <p className="mono-micro">{String(i + 1).padStart(2, '0')} / 06</p>
                  <h3 className="font-display text-[26px] font-medium leading-[1.15] tracking-[-0.01em] text-ink sm:text-[30px]">
                    {slide.title}
                  </h3>
                  <p className="max-w-md text-[15px] leading-relaxed text-ink-soft">{slide.body}</p>
                  <a
                    href={TARGETS[i]}
                    className="inline-flex min-h-[44px] w-fit items-center gap-1.5 text-[15px] font-medium text-ink underline decoration-[rgba(28,28,26,0.35)] underline-offset-4 transition-colors duration-150 hover:decoration-[#1C1C1A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
                  >
                    {slide.cta}
                    <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
                  </a>
                </div>
                <div
                  aria-hidden="true"
                  data-testid={`tool-mock-${i}`}
                  className={`m-4 grid place-items-center rounded-[18px] p-5 sm:m-5 sm:p-7 lg:m-6 ${ACCENTS[i]}`}
                >
                  <div className="w-full max-w-[330px] rounded-[14px] bg-white p-5 shadow-[0_6px_18px_rgba(28,28,26,0.08)]">
                    <Mock mock={mock} />
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
}
