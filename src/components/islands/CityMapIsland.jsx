import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useColleges } from '../../hooks/useColleges.js';
import { useFxRate } from '../../hooks/useFxRate.js';
import { fetchCityWeather } from '../../lib/weather.js';
import { formatInr } from '../../lib/collegeMath.js';

// Stylised corridor geography in a 1000x760 viewBox (pure decoration, the
// accessible controls are the real buttons layered on top).
const PINS = [
  { id: 'moscow', dest: 'sechenov-moscow', x: 210, y: 130, city: 'Moscow', flightKey: 'moscow' },
  { id: 'stp', dest: 'spbsmu-st-petersburg', x: 105, y: 200, city: 'Saint Petersburg', flightKey: 'stp' },
  { id: 'kazan', dest: 'kfu-kazan', x: 425, y: 260, city: 'Kazan', flightKey: 'kazan' },
  { id: 'yoshkar', dest: 'yoshkar-ola-mari', x: 465, y: 320, city: 'Yoshkar-Ola', flightKey: 'yoshkar' },
  { id: 'volgograd', dest: 'vsmu-volgograd', x: 420, y: 470, city: 'Volgograd', flightKey: 'volgograd' }
];
const DELHI = { x: 590, y: 660 };
const MONTHLY_PRESETS = [
  { key: 'presetHousing', rub: 6000 },
  { key: 'presetMess', rub: 9000 },
  { key: 'presetTransit', rub: 1500 },
  { key: 'presetSim', rub: 700 },
  { key: 'presetLaundry', rub: 2500 }
];
const WINTER_STOPS = [0, -5, -15, -25];

function CorridorSvg({ activeDest, colleges, t }) {
  const collegeByDest = useMemo(
    () => Object.fromEntries(colleges.map((c) => [c.destinationId || c.id, c])),
    [colleges]
  );
  const arc = (pin) => {
    const mx = (DELHI.x + pin.x) / 2;
    const my = Math.min(DELHI.y, pin.y) - 80;
    return `M ${DELHI.x} ${DELHI.y} Q ${mx} ${my} ${pin.x} ${pin.y}`;
  };
  return (
    <svg
      viewBox="0 0 760 760"
      className="h-full w-full"
      aria-hidden="true"
      data-testid="corridor-svg"
    >
      {/* Russia landmass (stylised, flat) */}
      <path
        d="M40 60 L 300 30 L 560 70 L 700 150 L 640 260 L 520 300 L 480 430 L 520 540 L 430 560 L 240 500 L 110 420 L 60 260 Z"
        fill="#FFFFFF"
        stroke="#DBDAD2"
        strokeWidth="2"
      />
      {/* India landmass (stylised, flat) */}
      <path
        d="M520 620 L 640 590 L 700 650 L 660 720 L 590 740 L 545 690 Z"
        fill="#FFFFFF"
        stroke="#DBDAD2"
        strokeWidth="2"
      />
      {/* dashed flight arcs */}
      {PINS.map((pin) => (
        <path
          key={pin.id}
          d={arc(pin)}
          fill="none"
          stroke="#9E9E96"
          strokeWidth="1.5"
          strokeDasharray="3 7"
          strokeLinecap="round"
        />
      ))}
      {/* flight-time tags */}
      {PINS.map((pin) => (
        <text
          key={`${pin.id}-t`}
          x={pin.x + 14}
          y={pin.y + 22}
          fontSize="12"
          fontFamily="Geist Mono, monospace"
          fill="#6B6B66"
        >
          {t(`islands.cities.flights.${pin.flightKey}`, '')}
        </text>
      ))}
      {/* city pins */}
      {PINS.map((pin) => {
        const college = collegeByDest[pin.dest];
        const active = activeDest === pin.dest;
        return (
          <g key={pin.id}>
            <circle
              cx={pin.x} cy={pin.y} r={active ? 13 : 9}
              fill="#E8764F"
              stroke="#1C1C1A"
              strokeWidth={active ? 2.5 : 1.5}
            />
            <text x={pin.x - 18} y={pin.y - 20} fontSize="13" fontFamily="Schibsted Grotesk Variable, sans-serif" fontWeight="600" fill="#1C1C1A">
              {pin.city}
            </text>
            {college && (
              <text x={pin.x + 14} y={pin.y + 38} fontSize="12" fontFamily="Geist Mono, monospace" fill="#1C1C1A">
                {t('islands.cities.tempTag', { temp: `${college.avgWinterC}°C` })}
              </text>
            )}
          </g>
        );
      })}
      {/* New Delhi departure */}
      <g>
        <rect x={DELHI.x - 8} y={DELHI.y - 8} width="16" height="16" rx="4" fill="#1C1C1A" />
        <text x={DELHI.x + 14} y={DELHI.y + 4} fontSize="13" fontFamily="Schibsted Grotesk Variable, sans-serif" fontWeight="600" fill="#1C1C1A">
          New Delhi
        </text>
      </g>
    </svg>
  );
}

/**
 * #cities island: custom SVG corridor map (zero tiles, zero keys, zero
 * Cyrillic) with accessible pin buttons + a city combobox, ONE dossier
 * panel, the monthly run-rate estimator, and the winter layering chips.
 */
export default function CityMapIsland() {
  const { t } = useTranslation();
  const { data: colleges } = useColleges();
  const fx = useFxRate();
  const [selected, setSelected] = useState('sechenov-moscow');
  const [liveTemp, setLiveTemp] = useState(null);
  const [tempLive, setTempLive] = useState(false);
  const [stop, setStop] = useState(null);

  const college = colleges.find((c) => c.id === selected) || colleges[0];

  useEffect(() => {
    if (!college) return undefined;
    let cancelled = false;
    setLiveTemp(null);
    setTempLive(false);
    fetchCityWeather({
      id: `city-${college.id}`,
      lat: college.lat,
      lon: college.lon,
      avgWinterC: college.avgWinterC
    }).then((result) => {
      if (cancelled) return;
      if (result.live && Number.isFinite(result.temp)) {
        setLiveTemp(Math.round(result.temp));
        setTempLive(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [college]);

  const monthlyRub = MONTHLY_PRESETS.reduce((sum, preset) => sum + preset.rub, 0);
  const monthlyInr = Math.round(monthlyRub * fx.rate);

  const stopTemp = stop ?? (tempLive ? liveTemp : college?.avgWinterC ?? 0);
  const layerKey = stopTemp >= -5 ? 'layer0' : stopTemp >= -15 ? 'layer5' : stopTemp > -25 ? 'layer15' : 'layer25';

  if (!college) {
    return (
      <section id="cities" className="py-16 lg:py-24" data-testid="cities-island">
        <div className="mx-auto max-w-6xl px-5">
          <div className="card-paper rounded-[16px] border border-hairline p-8 text-[15px] text-ink-soft">{t('budget.loading', 'Loading…')}</div>
        </div>
      </section>
    );
  }

  return (
    <section id="cities" aria-labelledby="cities-title" className="bg-notebook-grid scroll-mt-24 py-16 lg:py-24" data-testid="cities-island">
      <div className="mx-auto max-w-6xl px-5">
        <p className="script-eyebrow">{t('islands.cities.eyebrow', '')}</p>
        <h2
          id="cities-title"
          className="mt-3 max-w-2xl font-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.01em] text-ink"
        >
          {t('islands.cities.title', '')}
        </h2>
        <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-ink-soft">{t('islands.cities.intro', '')}</p>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Map card */}
          <div className="card-paper relative rounded-[16px] border border-hairline p-5 lg:col-span-7">
            <div className="relative aspect-square w-full" data-testid="corridor-frame">
              <div className="absolute inset-0">
                <CorridorSvg activeDest={college.destinationId || college.id} colleges={colleges} t={t} />
              </div>
              {/* accessible pin buttons overlay */}
              {PINS.map((pin) => (
                <button
                  key={pin.id}
                  type="button"
                  onClick={() => setSelected(pin.dest)}
                  aria-label={t('islands.cities.pinLabel', { city: pin.city })}
                  aria-pressed={selected === pin.dest}
                  data-testid={`map-pin-${pin.id}`}
                  className="absolute hidden -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] sm:block"
                  style={{
                    left: `${(pin.x / 760) * 100}%`,
                    top: `${(pin.y / 760) * 100}%`,
                    width: 44,
                    height: 44
                  }}
                />
              ))}
            </div>
            <label className="mt-4 grid grid-cols-1 gap-1.5 text-[14px] font-medium text-ink">
              {t('islands.cities.pickCity', '')}
              <select
                value={selected}
                onChange={(event) => setSelected(event.target.value)}
                data-testid="city-select"
                className="min-h-[44px] w-full rounded-[12px] border border-hairline bg-white px-3 font-mono text-[13px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
              >
                {colleges.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.city} — {item.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Dossier card */}
          <div className="card-paper rounded-[16px] border border-hairline p-6 lg:col-span-5" data-testid="city-dossier">
            <p className="mono-micro">{college.city}</p>
            <h3 className="mt-1 font-display text-[24px] font-medium leading-snug text-ink">{college.name}</h3>
            <dl className="mt-5 grid grid-cols-1 gap-3 text-[14px]">
              <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3">
                <dt className="text-ink-soft">{t('islands.cities.dossierFlight', '')}</dt>
                <dd className="font-mono text-[13px] text-ink" data-testid="dossier-flight">
                  {t(`islands.cities.flights.${(PINS.find((p) => p.dest === college.id) || PINS[0]).flightKey}`, '')}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3">
                <dt className="text-ink-soft">{t('islands.cities.dossierWinter', '')}</dt>
                <dd className="font-mono text-[13px] text-ink" data-testid="dossier-winter">
                  {college.avgWinterC}°C
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3">
                <dt className="text-ink-soft">{t('islands.cities.liveTemp', '')}</dt>
                <dd className="font-mono text-[13px] text-ink" data-testid="dossier-live-temp">
                  {tempLive ? `${liveTemp > 0 ? '+' : ''}${liveTemp}°C` : `${college.avgWinterC}°C ${t('islands.cities.tempFallback', '')}`}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3">
                <dt className="text-ink-soft">{t('islands.cities.dossierTuition', '')}</dt>
                <dd className="font-mono text-[13px] text-ink">{formatInr(Math.round((Number(college.annualTuitionRub) || 0) * fx.rate))}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3">
                <dt className="text-ink-soft">{t('islands.cities.dossierHostel', '')}</dt>
                <dd className="font-mono text-[13px] text-ink">{formatInr(Math.round((Number(college.hostelRub) || 0) * fx.rate))}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-ink-soft">{t('islands.cities.dossierMess', '')}</dt>
                <dd className="text-right font-medium text-ink">{college.indianMess || '—'}</dd>
              </div>
            </dl>
            <p className="mt-4 flex items-start gap-2 rounded-[12px] bg-paper-alt p-3 text-[13px] leading-relaxed text-ink">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-coral" aria-hidden="true" />
              {t('islands.cities.dossierHeating', '')}
            </p>
          </div>
        </div>

        {/* Monthly run-rate + winter layering */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8" data-testid="monthly-card">
            <p className="mono-micro">{t('islands.cities.monthlyTitle', '')}</p>
            <p className="mt-2 text-[15px] text-ink-soft">{t('islands.cities.monthlyIntro', '')}</p>
            <div className="mt-4">
              {MONTHLY_PRESETS.map((preset) => (
                <div key={preset.key} className="flex items-center justify-between border-b border-hairline py-2.5 text-[14px] last:border-b-0">
                  <span className="text-ink-soft">{t(`islands.cities.${preset.key}`, '')}</span>
                  <span className="font-mono text-[13px] text-ink">{preset.rub.toLocaleString('en-IN')} RUB</span>
                </div>
              ))}
              <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <p className="font-display text-[24px] font-bold tabular-nums text-ink" data-testid="monthly-total">
                  {t('islands.cities.monthlyTotal', { rub: monthlyRub.toLocaleString('en-IN') })}
                </p>
                <p className="rounded-full bg-lime px-3 py-1 font-mono text-[12px] font-medium text-ink" data-testid="monthly-inr">
                  {t('islands.cities.monthlyInr', { inr: formatInr(monthlyInr) })}
                </p>
                <p className="font-mono text-[12px] text-ink-soft" data-testid="yearly-rate">
                  {t('islands.cities.yearlyRate', { inr: formatInr(monthlyInr * 12) })}
                </p>
              </div>
            </div>
          </div>

          <div className="card-paper rounded-[16px] border border-hairline p-6 sm:p-8" data-testid="winter-card">
            <p className="mono-micro">{t('islands.cities.winterTitle', '')}</p>
            <p className="mt-2 text-[15px] text-ink-soft">{t('islands.cities.winterIntro', '')}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label={t('islands.cities.winterTitle', '')}>
              {WINTER_STOPS.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setStop(value)}
                  aria-pressed={stop === value}
                  data-testid={`winter-stop-${value}`}
                  className={`min-h-[44px] rounded-full border px-4 font-mono text-[13px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] ${
                    stop === value ? 'border-ink bg-ink text-[#F4F3EF]' : 'border-hairline bg-white text-ink hover:border-ink'
                  }`}
                >
                  {value}°C
                </button>
              ))}
              <button
                type="button"
                onClick={() => { setStop(null); }}
                data-testid="winter-city-temp"
                className="min-h-[44px] rounded-full bg-lime px-4 font-mono text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-lime-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A]"
              >
                {t('islands.cities.useCityTemp', { city: college.city })}
              </button>
            </div>
            <p className="mt-3 font-mono text-[12px] text-ink-soft" data-testid="winter-current">
              {t('islands.cities.currentStop', { temp: `${stopTemp > 0 ? '+' : ''}${stopTemp}°C` })}
            </p>
            <p className="mt-4 rounded-[12px] bg-paper-alt p-4 text-[15px] leading-relaxed text-ink" data-testid="winter-layer">
              {t(`islands.cities.${layerKey}`, '')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
