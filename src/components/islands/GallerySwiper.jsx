import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, A11y } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';

const GROUPS = [
  [
    { src: './assets/slides/campus-1.svg', alt: 'Lecture block illustration' },
    { src: './assets/slides/campus-2.svg', alt: 'Anatomy lab illustration' },
    { src: './assets/slides/campus-3.svg', alt: 'Skills lab illustration' }
  ],
  [
    { src: './assets/slides/hostel-1.svg', alt: 'Shared hostel room illustration' },
    { src: './assets/slides/hostel-2.svg', alt: 'Hostel study desk with heating illustration' },
    { src: './assets/slides/hostel-3.svg', alt: 'Hostel corridor illustration' }
  ],
  [
    { src: './assets/slides/mess-1.svg', alt: 'Weekly thali illustration' },
    { src: './assets/slides/mess-2.svg', alt: 'Mess counter illustration' },
    { src: './assets/slides/mess-3.svg', alt: 'Mess dining hall illustration' }
  ]
];

const GROUP_LABELS = ['campus', 'hostel', 'mess'];

/**
 * Lazy gallery chunk: the campus/hostel/mess slides in one Swiper with
 * custom 44px Loopsii controls. grid-cols-1 + min-w-0 containment keeps
 * 360px overflow-free; the Swiper blue never reaches production (theme
 * overrides + the stripSwiperBlue build transform).
 */
export default function GallerySwiper({ t }) {
  return (
    <div className="min-w-0" data-testid="gallery-swiper">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" data-testid="gallery-groups">
        {GROUP_LABELS.map((label, i) => (
          <div key={label} className="card-paper rounded-[14px] border border-hairline p-4">
            <p className="mono-micro">{t(`media.${label}`, '')}</p>
            <Swiper
              modules={[Navigation, A11y]}
              navigation={{
                prevEl: `.gallery-prev-${i}`,
                nextEl: `.gallery-next-${i}`
              }}
              spaceBetween={10}
              slidesPerView={1}
              loop={false}
              className="mt-3 overflow-hidden rounded-[12px]"
            >
              {GROUPS[i].map((slide, gi) => (
                <SwiperSlide key={slide.src}>
                  <img src={slide.src} alt={t(`media.alts.${label}-${gi + 1}`, slide.alt)} loading="lazy" className="aspect-[4/3] w-full bg-paper-alt object-cover" />
                </SwiperSlide>
              ))}
            </Swiper>
            <div className="mt-3 flex items-center justify-between">
              <button
                type="button"
                aria-label={t('media.prev', '')}
                className={`gallery-prev-${i} grid h-11 w-11 place-items-center rounded-full border border-hairline bg-white text-ink transition-colors duration-150 hover:bg-paper-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                aria-label={t('media.next', '')}
                className={`gallery-next-${i} grid h-11 w-11 place-items-center rounded-full border border-hairline bg-white text-ink transition-colors duration-150 hover:bg-paper-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
