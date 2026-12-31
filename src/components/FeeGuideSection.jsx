import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import CtaCluster from './CtaCluster.jsx';

/**
 * S9 fee guide: split lime/white card — ink only on the lime panel — with
 * the giant six-year figure, the included list, and the parent-guide CTA
 * that also dispatches `rx:download-guide` for Phase 3 wiring.
 */
export default function FeeGuideSection() {
  const { t } = useTranslation();
  const items = t('s9.items.list', { returnObjects: true });
  const itemList = Array.isArray(items) ? items : [];

  return (
    <section id="fee-guide" className="scroll-mt-24 py-16 lg:py-24" aria-labelledby="fee-guide-title" data-testid="fee-guide">
      <div className="mx-auto max-w-6xl px-5">
        <h2
          id="fee-guide-title"
          className="max-w-2xl font-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-ink"
        >
          {t('s9.title', '')}
        </h2>

        <div
          className="card-paper mt-8 grid grid-cols-1 overflow-hidden rounded-[20px] border border-hairline lg:grid-cols-2"
          data-testid="fee-card"
        >
          <div className="bg-lime p-8 text-ink sm:p-10 lg:p-12">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink">{t('s9.monoLabel', '')}</p>
            <p
              className="mt-5 font-display text-[clamp(3.5rem,8vw,6.875rem)] font-bold leading-[1.02] tabular-nums tracking-[-0.02em] text-ink"
              data-testid="fee-figure"
            >
              <span className="align-super text-[0.45em] font-medium">₹</span>
              18
              <span className="text-[0.55em] font-medium">–</span>
              32
              <span className="align-super text-[0.45em] font-medium">L</span>
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-ink">{t('s9.caption', '')}</p>
          </div>

          <div className="bg-white p-8 sm:p-10 lg:p-12">
            <h3 className="font-display text-[20px] font-medium text-ink">{t('s9.includedTitle', '')}</h3>
            <ul className="mt-5">
              {itemList.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 border-b border-hairline py-3.5 last:border-b-0"
                >
                  <Check size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-sage-ink" aria-hidden="true" />
                  <span className="text-[15px] leading-snug text-ink">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
          <CtaCluster
            href="#admissions"
            testId="fee-guide-cta"
            onClick={() => window.dispatchEvent(new CustomEvent('rx:download-guide'))}
          >
            {t('s9.cta', '')}
          </CtaCluster>
          <p className="font-mono text-[13px] text-ink-soft">{t('s9.subline', '')}</p>
        </div>
      </div>
    </section>
  );
}
