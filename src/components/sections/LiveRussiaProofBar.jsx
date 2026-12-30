import { useEffect, useState } from 'react';
import { useColleges } from '../../hooks/useColleges.js';
import { fetchCityWeather, formatTemp } from '../../lib/weather.js';

function formatClock(timeZone, now) {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(now);
  } catch {
    return '--:--:--';
  }
}

/**
 * Unified honest proof bar: IST vs MSK dual clock plus live open-meteo
 * temperature with a 5s timeout and the sample winter-average fallback.
 * Also publishes the current city temperature to the winter guide via
 * onWeatherSync.
 */
export default function LiveRussiaProofBar({ selectedCity, onWeatherSync }) {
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

  const sourceText = weather.live ? 'SOURCE · OPEN-METEO LIVE' : 'SOURCE · CACHED WINTER AVERAGE';

  return (
    <section aria-label="Live Russia proof bar" className="border-b border-editorial bg-black text-cream">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-5 py-4 sm:grid-cols-4">
        <div>
          <p className="font-mono text-[10px] tracking-widest text-cream/80">NEW DELHI / IST</p>
          <p className="font-mono text-lg font-medium text-white" data-testid="clock-ist">{formatClock('Asia/Kolkata', now)}</p>
        </div>
        <div>
          <p className="font-mono text-[10px] tracking-widest text-cream/80">MOSCOW / MSK</p>
          <p className="font-mono text-lg font-medium text-white" data-testid="clock-msk">{formatClock('Europe/Moscow', now)}</p>
        </div>
        <div>
          <p className="font-mono text-[10px] tracking-widest text-cream/80">{weatherLabel.toUpperCase()} TEMP</p>
          <p className="font-mono text-lg font-medium text-yellow">{formatTemp(weather.temp)}</p>
        </div>
        <div>
          <p className="font-mono text-[10px] tracking-widest text-cream/80">DATA SOURCE</p>
          <p className="font-mono text-[11px] leading-snug text-cream/90">{sourceText}</p>
        </div>
      </div>
    </section>
  );
}
