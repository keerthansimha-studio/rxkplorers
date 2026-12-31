import { useEffect, useState } from 'react';
import { useColleges } from '../../hooks/useColleges.js';
import { fetchCityWeather, formatTemp } from '../../lib/weather.js';
import { useTranslation } from 'react-i18next';

function formatClock(timeZone, now) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(now);
  } catch {
    return '--:--';
  }
}

/**
 * Live corridor readout embedded in the dark hero: IST and MSK clocks plus
 * the live Open-Meteo temperature with a cached winter-average fallback.
 * Publishes the current city temperature to the winter guide via
 * onWeatherSync. No debug labels: the only source tag is a tiny live/cached
 * chip so families always know how fresh the reading is.
 */
export default function LiveRussiaProofBar({ selectedCity, onWeatherSync }) {
  const { t } = useTranslation();
  const { data: colleges } = useColleges();
  const [now, setNow] = useState(() => new Date());
  const [weather, setWeather] = useState({ temp: null, live: false });
  const [weatherLabel, setWeatherLabel] = useState('Moscow');

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const moscow = colleges.find((item) => item.city === 'Moscow');
  const city = selectedCity || (moscow ? { id: 'moscow-proof', name: 'Moscow', lat: 55.7558, lon: 37.6173, avgWinterC: moscow.avgWinterC } : null);

  useEffect(() => {
    if (!city) return undefined;
    let cancelled = false;
    setWeatherLabel(city.name);
    fetchCityWeather(city).then((result) => {
      if (cancelled) return;
      setWeather(result);
      onWeatherSync?.({ city: city.name, tempC: result.temp, live: result.live, avgWinterC: city.avgWinterC ?? null });
    });
    return () => {
      cancelled = true;
    };
  }, [city?.id, city?.name, onWeatherSync]);

  const sourceTag = weather.live ? t('proofbar.liveTag') : t('proofbar.cachedTag');

  return (
    <div
      aria-label={t('proofbar.proofAria')}
      data-testid="corridor-bar"
      className="pointer-events-auto grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-white/12 bg-white/8 sm:grid-cols-3"
    >
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 sm:flex-col sm:items-start sm:justify-center sm:gap-0.5">
        <p className="font-mono text-[11px] text-herotext-2">{t('proofbar.ist')}</p>
        <p className="font-mono text-sm font-medium text-herotext" data-testid="clock-ist">
          {formatClock('Asia/Kolkata', now)} <span className="text-[10px] text-herotext-2">IST</span>
        </p>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-white/12 px-4 py-2.5 sm:flex-col sm:items-start sm:justify-center sm:gap-0.5 sm:border-l sm:border-t-0">
        <p className="font-mono text-[11px] text-herotext-2">{t('proofbar.msk')}</p>
        <p className="font-mono text-sm font-medium text-herotext" data-testid="clock-msk">
          {formatClock('Europe/Moscow', now)} <span className="text-[10px] text-herotext-2">MSK</span>
        </p>
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-white/12 px-4 py-2.5 sm:flex-col sm:items-start sm:justify-center sm:gap-0.5 sm:border-l sm:border-t-0">
        <p className="font-mono text-[11px] text-herotext-2">
          {weatherLabel} {t('proofbar.weather')}
        </p>
        <p className="whitespace-nowrap font-mono text-sm font-medium text-herotext" data-testid="corridor-temp">
          {weather.temp === null ? '…' : formatTemp(weather.temp)}
          <span className="ml-1.5 whitespace-nowrap rounded-full border border-white/20 px-1.5 py-0.5 text-[9px] text-herotext-2">{sourceTag}</span>
        </p>
      </div>
    </div>
  );
}
