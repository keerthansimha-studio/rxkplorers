import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';

const SwiperGallery = lazy(() => import('../media/SwiperGallery.jsx'));

const CATEGORIES = ['campus', 'hostel', 'mess'];

/** Photo sliders for campus/labs, hostel rooms, and the Indian mess. */
export default function MediaSection() {
  const { t } = useTranslation();

  return (
    <section id="media" aria-labelledby="media-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs tracking-widest">{t('media.kicker')}</p>
        <h2 id="media-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          {t('media.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body font-light text-cream">{t('media.intro')}</p>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {CATEGORIES.map((category) => (
          <div key={category} className="grid gap-2">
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
