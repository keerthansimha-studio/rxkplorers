import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';

/**
 * S10 FAQ (M8): sticky question header on the left, a single-open
 * accessible accordion on the right. Panels reveal via the M8
 * grid-template-rows transition (no max-height clipping of long Hindi
 * answers); the Plus icon rotates 45deg into a cross (transform only).
 * Keyboard: native <button> handles Enter/Space; focus ring is 2px ink.
 */
export default function FaqSection() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(0);
  const items = t('s10.items.list', { returnObjects: true });
  const itemList = Array.isArray(items) ? items : [];

  return (
    <section id="faq" className="scroll-mt-24 py-16 lg:py-24" aria-labelledby="faq-title" data-testid="faq">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start" data-testid="faq-header">
          <p className="script-eyebrow">{t('s10.eyebrow', '')}</p>
          <h2
            id="faq-title"
            className="mt-3 max-w-md font-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-ink"
          >
            {t('s10.title', '')}
          </h2>
        </div>

        <div className="lg:col-span-7" data-testid="faq-list">
          {itemList.map((item, i) => {
            const isOpen = open === i;
            return (
              <div key={item.q} className="border-b border-hairline" data-testid={`faq-item-${i}`}>
                <h3 className="font-display">
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-p-${i}`}
                    onClick={() => setOpen((prev) => (prev === i ? null : i))}
                    data-testid={`faq-btn-${i}`}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-[17px] font-medium leading-snug text-ink transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
                  >
                    {item.q}
                    <span
                      aria-hidden="true"
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-hairline bg-white transition-transform duration-200 ${
                        isOpen ? 'rotate-45 border-ink' : ''
                      }`}
                    >
                      <Plus size={16} strokeWidth={1.5} className="text-ink" />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-p-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  className={`m8-panel ${isOpen ? 'is-open' : ''}`}
                  data-testid={`faq-panel-${i}`}
                >
                  <div className="m8-panel-clip">
                    <p className="max-w-2xl pb-6 pr-10 text-[15px] leading-relaxed text-ink-soft">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
