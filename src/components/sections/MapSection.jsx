import { Suspense, lazy } from 'react';
import { Badge } from '../ui/Badge.jsx';
import { useColleges } from '../../hooks/useColleges.js';
import { useTranslation } from 'react-i18next';

const RussiaMap = lazy(() => import('./RussiaMap.jsx'));

/** Section shell so the heading renders instantly while the Leaflet chunk loads. */
export default function MapSection() {
  const { t } = useTranslation();
  const { data: colleges } = useColleges();
  const cities = new Set(colleges.map((item) => item.city)).size;

  return (
    <section id="map" aria-labelledby="map-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs tracking-widest">{t('map.kicker')}</p>
        <h2 id="map-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          {t('map.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body font-light text-cream">
          {t('map.intro', { cities, count: colleges.length })}
        </p>
        <div className="mt-3"><Badge variant="ink">MAP TILES · OPENSTREETMAP · WEATHER · OPEN-METEO</Badge></div>
      </div>
      <div className="mt-4">
        <Suspense fallback={<p className="font-mono text-xs text-ink">Loading the map module…</p>}>
          <RussiaMap />
        </Suspense>
      </div>
    </section>
  );
}
