import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';

const SwiperGallery = lazy(() => import('../media/SwiperGallery.jsx'));

const CATEGORIES = ['campus', 'hostel', 'mess'];

/** Photo sliders for campus/labs, hostel rooms, and the Indian mess. */
export default function MediaSection() {
  const { t } = useTranslation();

  return (
    <section id="media" aria-labelledby="media-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs">{t('media.kicker')}</p>
        <h2 id="media-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('media.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">{t('media.intro')}</p>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {CATEGORIES.map((category) => (
          <div key={category} className="grid grid-cols-1 gap-2">
            <h3 className="font-display text-lg font-bold">{t(`media.${category}`)}</h3>
            <Suspense fallback={<p className="font-mono text-xs text-ink">{t('media.loading')}</p>}>
              <SwiperGallery category={category} />
            </Suspense>
          </div>
        ))}
      </div>
    </section>
  );
}
