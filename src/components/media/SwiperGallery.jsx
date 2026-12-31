import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Keyboard, Navigation, Pagination, A11y } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/a11y';
import 'swiper/css/keyboard';
import '../../styles/swiper-overrides.css';

const CATEGORY_SLIDES = {
  campus: [
    { src: './assets/slides/campus-1.svg', alt: 'Sample lecture block illustration [SAMPLE DATA]' },
    { src: './assets/slides/campus-2.svg', alt: 'Sample anatomy lab illustration [SAMPLE DATA]' },
    { src: './assets/slides/campus-3.svg', alt: 'Sample skills lab illustration [SAMPLE DATA]' }
  ],
  hostel: [
    { src: './assets/slides/hostel-1.svg', alt: 'Sample shared hostel room illustration [SAMPLE DATA]' },
    { src: './assets/slides/hostel-2.svg', alt: 'Sample hostel study desk with heating illustration [SAMPLE DATA]' },
    { src: './assets/slides/hostel-3.svg', alt: 'Sample hostel corridor illustration [SAMPLE DATA]' }
  ],
  mess: [
    { src: './assets/slides/mess-1.svg', alt: 'Sample weekly thali illustration [SAMPLE DATA]' },
    { src: './assets/slides/mess-2.svg', alt: 'Sample mess counter illustration [SAMPLE DATA]' },
    { src: './assets/slides/mess-3.svg', alt: 'Sample dining hall illustration [SAMPLE DATA]' }
  ]
};

/**
 * Touch-friendly Swiper gallery with custom >=44px palette controls.
 * Swiper handles keyboard arrows, ARIA live regions, and touch gestures;
 * the navigation buttons drive the instance directly.
 */
export default function SwiperGallery({ category }) {
  const { t } = useTranslation();
  const swiperRef = useRef(null);
  const slides = CATEGORY_SLIDES[category] || [];

  return (
    <div className="min-w-0 border border-editorial bg-white" data-testid={`swiper-${category}`}>
      <Swiper
        modules={[Keyboard, Navigation, Pagination, A11y]}
        onSwiper={(instance) => { swiperRef.current = instance; }}
        keyboard={{ enabled: true, onlyInViewport: true }}
        pagination={{ clickable: true }}
        a11y={{ enabled: true }}
        loop
        className="h-[300px] bg-cream sm:h-[340px]"
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.src} className="grid grid-cols-1 place-items-center bg-cream">
            <img
              src={slide.src}
              alt={slide.alt}
              loading="lazy"
              className="h-full w-full object-contain"
            />
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="flex items-center justify-between gap-3 border-t border-editorial p-3">
        <button
          type="button"
          onClick={() => swiperRef.current?.slidePrev()}
          aria-label={t('media.prev')}
          className="inline-flex min-h-[44px] items-center gap-2 border border-editorial bg-white px-4 font-mono text-xs font-medium text-black hover:bg-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          ← {t('media.prev')}
        </button>
        <button
          type="button"
          onClick={() => swiperRef.current?.slideNext()}
          aria-label={t('media.next')}
          className="inline-flex min-h-[44px] items-center gap-2 border border-editorial bg-yellow px-4 font-mono text-xs font-medium text-black hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
        >
          {t('media.next')} →
        </button>
      </div>
    </div>
  );
}
