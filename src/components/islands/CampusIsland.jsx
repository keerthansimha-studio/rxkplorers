import { Suspense, lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useJsonData } from '../../hooks/useJsonData.js';

const GallerySwiper = lazy(() => import('./GallerySwiper.jsx'));
const ReelPlayer = lazy(() => import('../media/ReelPlayer.jsx'));

const FALLBACK_REELS = [];

/**
 * #campus island: ONE tabbed showcase instead of repeated card walls.
 * Gallery tab = lazy Swiper chunk; Vlogs tab = reels.json via the validated
 * ReelPlayer. Dormant video sources render a quiet poster note — never a
 * loud placeholder badge.
 */
export default function CampusIsland() {
  const { t } = useTranslation();
  const [tab, setTab] = useState('gallery');
  const { data: reels } = useJsonData('./data/reels.json', FALLBACK_REELS);
  const [activeReel, setActiveReel] = useState(0);

  const reelList = Array.isArray(reels) ? reels : [];
  const reel = reelList[activeReel];

  const resolveUrl = (entry) => {
    if (!entry) return null;
    if (entry.videoSrc) return entry.videoSrc;
    if (entry.youtubeId) return `https://www.youtube-nocookie.com/watch?v=${entry.youtubeId}`;
    return null;
  };

  const tabs = [
    { id: 'gallery', label: t('islands.campus.tabGallery', '') },
    { id: 'vlogs', label: t('islands.campus.tabVlogs', '') }
  ];

  return (
    <section id="campus" aria-labelledby="campus-title" className="bg-notebook-grid scroll-mt-24 py-16 lg:py-24" data-testid="campus-island">
      <div className="mx-auto max-w-6xl px-5">
        <p className="script-eyebrow">{t('islands.campus.eyebrow', '')}</p>
        <h2
          id="campus-title"
          className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-ink"
        >
          {t('islands.campus.title', '')}
        </h2>

        <div className="card-paper mt-8 rounded-[16px] border border-hairline p-6 sm:p-8">
          <div role="tablist" aria-label={t('islands.campus.title', '')} className="flex flex-wrap gap-2" data-testid="campus-tabs">
            {tabs.map((entry) => (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={tab === entry.id}
                aria-controls={`campus-panel-${entry.id}`}
                id={`campus-tab-${entry.id}`}
                onClick={() => setTab(entry.id)}
                data-testid={`campus-tab-${entry.id}`}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-5 text-[14px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] ${
                  tab === entry.id ? 'border-ink bg-ink text-[#F4F3EF]' : 'border-hairline bg-white text-ink hover:border-ink'
                }`}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <div
            id="campus-panel-gallery"
            role="tabpanel"
            aria-labelledby="campus-tab-gallery"
            hidden={tab !== 'gallery'}
            className="mt-6"
            data-testid="campus-panel-gallery"
          >
            <Suspense fallback={<div className="h-[300px] rounded-[12px] bg-paper-alt" />}>
              <GallerySwiper t={t} />
            </Suspense>
            <p className="mt-3 font-mono text-[11px] text-ink-soft">{t('islands.campus.galleryCaption', '')}</p>
          </div>

          <div
            id="campus-panel-vlogs"
            role="tabpanel"
            aria-labelledby="campus-tab-vlogs"
            hidden={tab !== 'vlogs'}
            className="mt-6"
            data-testid="campus-panel-vlogs"
          >
            {reelList.length > 0 && (
              <label className="grid max-w-sm grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
                {t('islands.campus.vlogPick', '')}
                <select
                  value={activeReel}
                  onChange={(event) => setActiveReel(Number(event.target.value))}
                  data-testid="reel-select"
                  className="min-h-[44px] w-full rounded-[12px] border border-hairline bg-white px-3 font-mono text-[13px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
                >
                  {reelList.map((entry, i) => (
                    <option key={entry.id || i} value={i}>{entry.title}</option>
                  ))}
                </select>
              </label>
            )}
            <div className="mt-4 overflow-hidden rounded-[12px] border border-hairline" data-testid="reel-frame">
              {reel && resolveUrl(reel) ? (
                <Suspense fallback={<div className="aspect-video w-full bg-paper-alt" />}>
                  <ReelPlayer url={resolveUrl(reel)} title={reel.title} />
                </Suspense>
              ) : (
                <div className="grid aspect-video w-full place-items-center bg-paper-alt p-6 text-center">
                  <div>
                    {reel && <p className="font-display text-[16px] font-medium text-ink">{reel.title}</p>}
                    <p className="mx-auto mt-2 max-w-sm text-[14px] leading-relaxed text-ink" data-testid="reel-dormant">
                      {t('islands.campus.reelPending', '')}
                    </p>
                  </div>
                </div>
              )}
            </div>
            <p className="mt-3 font-mono text-[11px] text-ink-soft">{t('islands.campus.vlogsCaption', '')}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
