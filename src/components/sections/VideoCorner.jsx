import { Suspense, lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Play } from 'lucide-react';
import { useJsonData } from '../../hooks/useJsonData.js';
import { resolveReelMedia } from '../../lib/videoUrl.js';
import { Dialog, DialogContent, DialogTitle } from '../ui/Dialog.jsx';

const ReelPlayer = lazy(() => import('../media/ReelPlayer.jsx'));

const FALLBACK_REELS = [
  {
    id: 'dorm-tour', dataLabel: '[SAMPLE DATA]', category: 'Dorm Tour', title: 'Hostel room and shared corridors',
    caption: 'Poster slot for a vertical walkthrough of a sample student hostel room and common area.',
    posterTheme: 'cream', videoSrc: null, youtubeId: null,
    assetHint: '[SAMPLE DATA] Add ./assets/videos/dorm-tour.mp4 or an 11-char YouTube ID'
  },
  {
    id: 'snow-check', dataLabel: '[SAMPLE DATA]', category: 'Snow Check', title: 'January walk to class',
    caption: 'Poster slot for a winter morning clip showing snow cover, boots, and the walk to campus.',
    posterTheme: 'black', videoSrc: null, youtubeId: null,
    assetHint: '[SAMPLE DATA] Add ./assets/videos/snow-check.mp4 or an 11-char YouTube ID'
  },
  {
    id: 'indian-mess', dataLabel: '[SAMPLE DATA]', category: 'Indian Mess', title: 'What the mess counter serves',
    caption: 'Poster slot for a vertical clip of an Indian mess counter and weekly meal routine.',
    posterTheme: 'yellow', videoSrc: null, youtubeId: null,
    assetHint: '[SAMPLE DATA] Add ./assets/videos/indian-mess.mp4 or an 11-char YouTube ID'
  },
  {
    id: 'classes', dataLabel: '[SAMPLE DATA]', category: 'Classes', title: 'A lecture and anatomy lab',
    caption: 'Poster slot for a classroom and dissection-lab preview from the first year.',
    posterTheme: 'white', videoSrc: null, youtubeId: null,
    assetHint: '[SAMPLE DATA] Add ./assets/videos/classes.mp4 or an 11-char YouTube ID'
  }
];

const THEME_CLASSES = {
  cream: 'bg-cream text-black border-editorial',
  black: 'bg-night text-herotext border-yellow',
  yellow: 'bg-yellow text-black border-editorial',
  white: 'bg-white text-black border-editorial'
};

/**
 * Reel corner driven by public/data/reels.json. Media URLs pass through the
 * strict resolver in lib/videoUrl.js; anything that does not validate renders
 * as a clean sample poster card, never as a player.
 */
export default function VideoCorner() {
  const { t } = useTranslation();
  const { data: reels } = useJsonData('./data/reels.json', FALLBACK_REELS);
  const [openReel, setOpenReel] = useState(null);

  const media = openReel ? resolveReelMedia(openReel) : null;

  return (
    <section id="reels" aria-labelledby="reels-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs">{t('video.kicker')}</p>
        <h2 id="reels-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('video.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">{t('video.intro')}</p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="reel-grid">
        {reels.map((reel) => {
          const playable = Boolean(resolveReelMedia(reel));
          const theme = THEME_CLASSES[reel.posterTheme] || THEME_CLASSES.cream;
          return (
            <article key={reel.id} className={`flex h-full flex-col gap-2 border p-4 ${theme}`}>
              <p className="font-mono text-[10px] opacity-80">
                {reel.category} · {reel.dataLabel}
              </p>
              <h3 className="font-display text-base font-bold leading-snug">{reel.title}</h3>
              <p className="font-body text-sm opacity-90">{reel.caption}</p>
              {playable ? (
                <button
                  type="button"
                  onClick={() => setOpenReel(reel)}
                  className="mt-auto inline-flex min-h-[44px] items-center gap-2 border border-editorial bg-white px-3 font-mono text-xs font-medium text-black hover:bg-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                >
                  <Play size={18} strokeWidth={1.5} className="h-4 w-4" aria-hidden="true" />
                  {t('video.open')}
                </button>
              ) : (
                <div className="mt-auto">
                  <p className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[10px] leading-tight opacity-80">
                    [SAMPLE PREVIEW — REPLACE IN PHASE 2B] · {t('video.noMedia')}
                  </p>
                  <p className="mt-1 font-mono text-[10px] leading-tight opacity-60">{reel.assetHint}</p>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <Dialog open={Boolean(openReel)} onOpenChange={(next) => { if (!next) setOpenReel(null); }}>
        {openReel ? (
          <DialogContent className="p-0" closeLabel={t('video.close')}>
            <div className="p-4" data-lenis-prevent>
              <DialogTitle className="pr-10 text-base">{t('video.modalTitle', { title: openReel.title })}</DialogTitle>
              <Suspense fallback={<p className="py-10 text-center font-mono text-xs text-ink">{t('video.loading')}</p>}>
                {media ? <ReelPlayer url={media.url} title={openReel.title} /> : (
                  <p className="py-10 text-center font-mono text-xs text-ink">{t('video.noMedia')}</p>
                )}
              </Suspense>
            </div>
          </DialogContent>
        ) : null}
      </Dialog>
    </section>
  );
}
