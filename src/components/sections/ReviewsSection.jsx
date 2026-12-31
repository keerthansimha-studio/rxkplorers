import { useTranslation } from 'react-i18next';
import { ENV, isConfigured } from '../../config/env.js';

const WIDGET_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * Dormant reviews container. When VITE_REVIEWS_WIDGET_ID is empty (the
 * committed default), a clean placeholder panel renders and zero external
 * scripts load. Even with an ID set, the embed script itself is wired in a
 * later phase; this component only ever renders markup, never script tags.
 */
export default function ReviewsSection() {
  const { t } = useTranslation();
  const configured = isConfigured(ENV.REVIEWS_WIDGET_ID) && WIDGET_ID_RE.test(ENV.REVIEWS_WIDGET_ID);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs">{t('reviews.kicker')}</p>
        <h2 id="reviews-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('reviews.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">{t('reviews.intro')}</p>
      </div>
      <div className="mt-4" data-testid="reviews-slot">
        {configured ? (
          <div
            className="border border-dashed border-editorial bg-cream p-6 text-center"
            data-reviews-widget-id={ENV.REVIEWS_WIDGET_ID}
          >
            <p className="font-mono text-xs text-ink">{t('reviews.configuredNote')}</p>
          </div>
        ) : (
          <div className="border border-dashed border-editorial bg-cream p-6 text-center">
            <p className="font-mono text-xs font-medium text-ink">{t('reviews.slot')}</p>
          </div>
        )}
      </div>
    </section>
  );
}
