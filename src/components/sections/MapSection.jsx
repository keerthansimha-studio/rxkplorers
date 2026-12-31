import { Suspense, lazy, useMemo } from 'react';
import { Badge } from '../ui/Badge.jsx';
import { useColleges } from '../../hooks/useColleges.js';
import { useTranslation } from 'react-i18next';
import { fetchCityWeather, formatTemp } from '../../lib/weather.js';
import LivingWinterSimulator from './LivingWinterSimulator.jsx';
import { PlaneTakeoff, Thermometer, Flame, GraduationCap, UtensilsCrossed } from 'lucide-react';
import { useEffect, useState } from 'react';

const RussiaMap = lazy(() => import('./RussiaMap.jsx'));

const CITY_FLIGHT_TIMES = {
  Moscow: 'Roughly 6.5 h nonstop from New Delhi [SAMPLE DATA]',
  Kazan: 'Roughly 9 to 11 h with one stop via Moscow [SAMPLE DATA]',
  Volgograd: 'Roughly 9 to 12 h with one stop via Moscow [SAMPLE DATA]',
  'St. Petersburg': 'Roughly 8 to 10 h with one stop via Moscow [SAMPLE DATA]',
  'Yoshkar-Ola': 'Fly to Kazan or Moscow, then train or bus; no regular direct flights [SAMPLE DATA]'
};

/**
 * 60/40 map + dossier section: the interactive English-label map on the
 * left, and the selected city dossier (flight time, live temperature,
 * heating reality, listed universities, Indian mess) plus the monthly
 * living cost and winter layering simulator on the right. Selecting a city
 * on the globe, the map, or the list keeps everything in sync via App state.
 */
export default function MapSection({ selectedCity, onSelectCity, weather }) {
  const { t } = useTranslation();
  const { data: colleges } = useColleges();
  const cities = useMemo(() => [...new Set(colleges.map((item) => item.city))], [colleges]);

  const fallbackCity = colleges.find((item) => item.city === 'Moscow') || colleges[0] || null;
  const activeCityName = selectedCity?.name || fallbackCity?.city || null;
  const cityColleges = activeCityName ? colleges.filter((item) => item.city === activeCityName) : [];

  const [cityTemp, setCityTemp] = useState(null);

  useEffect(() => {
    if (!activeCityName || !fallbackCity && !selectedCity) return undefined;
    const probe = selectedCity || (fallbackCity
      ? { id: fallbackCity.id, name: fallbackCity.city, lat: fallbackCity.lat, lon: fallbackCity.lon, avgWinterC: fallbackCity.avgWinterC }
      : null);
    if (!probe) return undefined;
    let cancelled = false;
    setCityTemp(null);
    fetchCityWeather(probe).then((result) => {
      if (!cancelled) setCityTemp(result);
    });
    return () => {
      cancelled = true;
    };
  }, [activeCityName, selectedCity, fallbackCity]);

  function selectByName(name) {
    const first = colleges.find((item) => item.city === name);
    if (first && onSelectCity) {
      onSelectCity({
        id: first.destinationId || first.id,
        name,
        lat: first.lat,
        lon: first.lon,
        avgWinterC: Number.isFinite(first.avgWinterC) ? first.avgWinterC : null
      });
    }
  }

  return (
    <section id="map" aria-labelledby="map-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs text-herotext-2">{t('map.kicker')}</p>
        <h2 id="map-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('map.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-herotext-2">
          {t('map.intro', { cities: cities.length, count: colleges.length })}
        </p>
        <div className="mt-3"><Badge variant="ink">Map tiles from OpenStreetMap &amp; CARTO · weather from Open-Meteo</Badge></div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[3fr_2fr]">
        <div>
          <Suspense fallback={<p className="font-mono text-xs text-ink">Loading the map module…</p>}>
            <RussiaMap onSelectCity={onSelectCity} />
          </Suspense>
        </div>

        <div className="grid grid-cols-1 content-start gap-3" data-testid="city-dossier">
          {activeCityName ? (
            <div className="rounded-xl border border-editorial bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-black">{activeCityName}</h3>
                {cities.length ? (
                  <select
                    value={activeCityName}
                    onChange={(event) => selectByName(event.target.value)}
                    aria-label={t('map.pickCityAria')}
                    className="min-h-[44px] rounded-lg border border-editorial bg-white px-3 font-body text-sm text-black"
                  >
                    {cities.map((name) => (
                      <option key={name} value={name}>{name}</option>
                    ))}
                  </select>
                ) : null}
              </div>
              <dl className="mt-3 grid grid-cols-1 gap-2.5 text-sm">
                <div className="flex items-start gap-2">
                  <PlaneTakeoff size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-accent-deep" aria-hidden="true" />
                  <div>
                    <dt className="font-body text-xs text-muted">{t('map.dossierFlight')}</dt>
                    <dd className="font-body text-sm font-medium text-black">{CITY_FLIGHT_TIMES[activeCityName] || 'Check current routes [SAMPLE DATA]'}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Thermometer size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-accent-deep" aria-hidden="true" />
                  <div>
                    <dt className="font-body text-xs text-muted">{t('map.dossierTemp')}</dt>
                    <dd className="font-body text-sm font-medium text-black">
                      {cityTemp === null ? '…' : `${formatTemp(cityTemp.temp)} (${cityTemp.live ? t('living.liveSource') : t('living.cachedSource')})`}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Flame size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-accent-deep" aria-hidden="true" />
                  <div>
                    <dt className="font-body text-xs text-muted">{t('map.dossierHeating')}</dt>
                    <dd className="font-body text-sm font-medium text-black">{t('map.heatingShort')}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <GraduationCap size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-accent-deep" aria-hidden="true" />
                  <div>
                    <dt className="font-body text-xs text-muted">{t('map.dossierUniversities', { count: cityColleges.length })}</dt>
                    <dd className="font-body text-sm font-medium text-black">
                      {cityColleges.map((item) => item.name).join(' · ') || '—'} [SAMPLE DATA]
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <UtensilsCrossed size={16} strokeWidth={1.5} className="mt-0.5 shrink-0 text-accent-deep" aria-hidden="true" />
                  <div>
                    <dt className="font-body text-xs text-muted">{t('map.dossierMess')}</dt>
                    <dd className="font-body text-sm font-medium text-black">
                      {[...new Set(cityColleges.map((item) => item.indianMess).filter(Boolean))].join(' · ') || '—'} [SAMPLE DATA]
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          ) : null}
          <LivingWinterSimulator weather={weather} />
        </div>
      </div>
    </section>
  );
}
