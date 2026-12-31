import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { useColleges } from '../../hooks/useColleges.js';
import { fetchCityWeather, formatTemp } from '../../lib/weather.js';

const FLIGHT_TIMES = {
  'sechenov-moscow': 'Roughly 6.5 h nonstop from New Delhi [SAMPLE DATA]',
  'kfu-kazan': 'Roughly 9 to 11 h with one stop via Moscow [SAMPLE DATA]',
  'vsmu-volgograd': 'Roughly 9 to 12 h with one stop via Moscow [SAMPLE DATA]',
  'spbsmu-st-petersburg': 'Roughly 8 to 10 h with one stop via Moscow [SAMPLE DATA]',
  'yoshkar-ola-mari': 'Fly to Kazan or Moscow, then train or bus; no regular direct flights [SAMPLE DATA]'
};

const HEATING_NOTE =
  'Centralized indoor heating: Russian university buildings and hostels keep interiors around 20 to 24 °C all winter, even at -25 °C outside.';

function buildPopupElement(city, collegeCount) {
  const wrap = document.createElement('div');
  wrap.className = 'rx-map-popup';

  const title = document.createElement('p');
  title.setAttribute('style', 'font-weight:700;margin:0 0 4px;');
  title.textContent = `${city.city} [SAMPLE DATA]`;
  wrap.append(title);

  const flights = document.createElement('p');
  flights.setAttribute('style', 'margin:0 0 2px;');
  flights.textContent = FLIGHT_TIMES[city.id] || 'Flight time: check current routes [SAMPLE DATA]';
  wrap.append(flights);

  const count = document.createElement('p');
  count.setAttribute('style', 'margin:0 0 2px;');
  count.textContent = `Sample universities listed here: ${collegeCount}`;
  wrap.append(count);

  const temp = document.createElement('p');
  temp.setAttribute('style', 'margin:0 0 2px;');
  temp.textContent = `${city.city} temperature: reading…`;
  wrap.append(temp);

  const heating = document.createElement('p');
  heating.setAttribute('style', 'margin:4px 0 0;');
  heating.textContent = HEATING_NOTE;
  wrap.append(heating);

  return { wrap, temp };
}

/**
 * Interactive Leaflet map of the sample Russian medical cities, including
 * Yoshkar-Ola. English-language CartoDB Voyager tiles (no Cyrillic map
 * clutter), custom navy-and-saffron pins with permanent English labels,
 * DOM-built popups (no markup injection), live Open-Meteo weather with a
 * cached fallback, and a static city list for accessibility and offline use.
 */
export default function RussiaMap({ onSelectCity }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const { data: colleges } = useColleges();

  useEffect(() => {
    let cancelled = false;
    let mapInstance = null;

    async function init() {
      try {
        const mod = await import('leaflet');
        const L = mod.default ?? mod;
        if (cancelled || !containerRef.current) return;

        mapInstance = L.map(containerRef.current, {
          scrollWheelZoom: false,
          zoomControl: true
        });
        mapInstance.setView([57.0, 44.0], 4);

        // English/Latin-friendly basemap so city labels never render in Cyrillic.
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
          subdomains: 'abcd',
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors &copy; CARTO'
        }).addTo(mapInstance);

        for (const city of colleges) {
          const count = colleges.filter((item) => item.city === city.city).length;
          const { wrap, temp } = buildPopupElement(city, count);

          // Crisp custom pin: saffron fill, deep-night border, English label.
          const icon = L.divIcon({
            className: 'rx-city-pin',
            html: '<span class="rx-city-pin-dot"></span>',
            iconSize: [22, 22],
            iconAnchor: [11, 11]
          });

          const marker = L.marker([city.lat, city.lon], { icon, title: city.city }).addTo(mapInstance);
          marker.bindTooltip(city.city, {
            permanent: true,
            direction: 'right',
            offset: [10, 0],
            className: 'rx-city-label'
          });
          marker.bindPopup(wrap);

          if (onSelectCity) {
            marker.on('click', () => {
              onSelectCity({
                id: city.destinationId || city.id,
                name: city.city,
                lat: city.lat,
                lon: city.lon,
                avgWinterC: Number.isFinite(city.avgWinterC) ? city.avgWinterC : null
              });
            });
          }

          marker.on('popupopen', async () => {
            temp.textContent = `${city.city} temperature: reading…`;
            const weather = await fetchCityWeather(city);
            if (!temp.isConnected) return;
            temp.textContent = `${city.city} temperature: ${formatTemp(weather.temp)} (${weather.live ? 'live' : 'cached winter average'})`;
          });
        }

        mapRef.current = mapInstance;
        setMapReady(true);
      } catch {
        if (!cancelled) setMapFailed(true);
      }
    }

    init();
    return () => {
      cancelled = true;
      if (mapInstance) {
        mapInstance.remove();
        mapRef.current = null;
      }
    };
  }, [colleges, onSelectCity]);

  return (
    <div className="grid grid-cols-1 gap-3">
      <div
        ref={containerRef}
        className="h-[420px] w-full overflow-hidden rounded-xl border border-editorial bg-cream"
        aria-label="Interactive map of Russian medical university cities"
        role="application"
        data-testid="russia-map"
      />
      {mapReady ? null : mapFailed ? (
        <p className="font-mono text-xs text-ink" role="status">
          Map tiles unavailable right now. The complete city list below carries every map fact.
        </p>
      ) : (
        <p className="font-mono text-xs text-ink" role="status">Loading the map…</p>
      )}

      <div className="grid grid-cols-1 gap-2" data-testid="map-city-list">
        {colleges.map((city) => (
          <div key={city.id} className="rounded-xl border border-editorial bg-white p-3">
            <p className="font-display text-base font-bold">
              {city.city} <span className="font-mono text-xs font-medium text-ink">· {city.name} [SAMPLE DATA]</span>
            </p>
            <p className="mt-1 text-sm">{FLIGHT_TIMES[city.id]}</p>
            <p className="mt-1 text-sm">{HEATING_NOTE}</p>
            <p className="mt-1 font-mono text-xs text-muted">
              Winter average {city.avgWinterC}°C [SAMPLE DATA]
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
