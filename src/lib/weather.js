const FETCH_TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map();

/**
 * Shared live-weather fetch for the proof bar and the map popups.
 * 5,000ms AbortController window, 10-minute cache, and the city's cached
 * winter average as the honest offline fallback.
 */
export async function fetchCityWeather(city) {
  if (!city || !Number.isFinite(city.lat) || !Number.isFinite(city.lon)) {
    return { temp: null, live: false };
  }
  const cached = cache.get(city.id);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) return cached.data;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m&timezone=auto`;
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    const temp = Number(json?.current?.temperature_2m);
    const data = { temp: Number.isFinite(temp) ? temp : null, live: true };
    cache.set(city.id, { time: Date.now(), data });
    return data;
  } catch {
    const data = { temp: Number.isFinite(city.avgWinterC) ? city.avgWinterC : null, live: false };
    cache.set(city.id, { time: Date.now(), data });
    return data;
  } finally {
    window.clearTimeout(timer);
  }
}

export function formatTemp(temp) {
  if (!Number.isFinite(temp)) return 'Unavailable';
  const rounded = Math.round(temp);
  return `${rounded > 0 ? '+' : ''}${rounded}°C`;
}
