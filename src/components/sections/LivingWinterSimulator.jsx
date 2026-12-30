import { useMemo, useState } from 'react';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { useColleges } from '../../hooks/useColleges.js';
import { CACHED_RUB_INR_RATE, formatInr, formatRub } from '../../lib/collegeMath.js';

const MESS_RUB_MONTH = 9000;
const COOK_RUB_MONTH = 6500;

const WINTER_STOPS = [
  {
    stop: 0,
    label: '0°C',
    layers: [
      'Base: long-sleeve thermal top and thermal leggings.',
      'Mid layer: fleece jacket or wool sweater.',
      'Outer shell: windproof light jacket with hood.',
      'Boots: water-resistant shoes with warm socks.'
    ]
  },
  {
    stop: -5,
    label: '-5°C',
    layers: [
      'Base: full thermal set, top and leggings.',
      'Mid layer: fleece plus a wool sweater.',
      'Outer shell: insulated winter coat with a hood.',
      'Boots: insulated waterproof boots with wool socks.'
    ]
  },
  {
    stop: -15,
    label: '-15°C',
    layers: [
      'Base: heavyweight thermal set.',
      'Mid layers: two fleece or wool layers.',
      'Outer shell: down or thick insulated parka with a covering hood.',
      'Boots: winter boots built for deep cold with thick wool socks.'
    ]
  },
  {
    stop: -25,
    label: '-25°C',
    layers: [
      'Base: heavyweight thermal set, top and bottom.',
      'Mid layers: two insulating layers plus a scarf.',
      'Outer shell: expedition-style down parka with hood and insulated gloves.',
      'Boots: extreme-cold boots with felt liners.'
    ]
  }
];

function pickStopForTemp(tempC) {
  if (!Number.isFinite(tempC)) return null;
  if (tempC >= 0) return 0;
  if (tempC >= -5) return -5;
  if (tempC >= -15) return -15;
  return -25;
}

/**
 * Monthly living cost estimator plus winter layering guide. Costs use the
 * cached sample rate; the layering stop can auto-sync from the live city
 * temperature published by the proof bar.
 */
export default function LivingWinterSimulator({ weather }) {
  const { data: colleges } = useColleges();
  const [housing, setHousing] = useState('hostel');
  const [flatRub, setFlatRub] = useState(22000);
  const [food, setFood] = useState('mess');
  const [transit, setTransit] = useState(1500);
  const [sim, setSim] = useState(700);
  const [misc, setMisc] = useState(2500);
  const [stop, setStop] = useState(null);

  const clamped = (value, max) => Math.max(0, Math.min(Number(value) || 0, max));

  const result = useMemo(() => {
    const selectedId = 'sechenov-moscow';
    const college = colleges.find((item) => item.id === selectedId);
    const hostelMonthly = Math.round((Number(college?.hostelRub) || 72000) / 12);
    const housingRub = housing === 'flat' ? clamped(flatRub, 100000) : hostelMonthly;
    const foodRub = food === 'cook' ? COOK_RUB_MONTH : MESS_RUB_MONTH;
    const lines = [
      ['HOUSING', housingRub],
      ['FOOD', foodRub],
      ['LOCAL METRO / TRANSIT', clamped(transit, 50000)],
      ['MOBILE SIM / DATA', clamped(sim, 50000)],
      ['LAUNDRY / MISC', clamped(misc, 50000)]
    ];
    const rubTotal = lines.reduce((sum, [, rub]) => sum + rub, 0);
    return { lines, rubTotal, inrTotal: Math.round(rubTotal * CACHED_RUB_INR_RATE), inrYear: Math.round(rubTotal * CACHED_RUB_INR_RATE * 12), hostelMonthly };
  }, [housing, flatRub, food, transit, sim, misc, colleges]);

  const activeStop = WINTER_STOPS.find((entry) => entry.stop === stop);
  const weatherText = weather && Number.isFinite(weather.tempC)
    ? `${weather.city}: ${Math.round(weather.tempC) > 0 ? '+' : ''}${Math.round(weather.tempC)}°C (${weather.live ? 'LIVE' : 'CACHED WINTER AVERAGE'})`
    : 'Select a city marker on the globe to read its current temperature here.';

  return (
    <section id="living" aria-labelledby="living-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs tracking-widest">11 / MONTHLY LIVING &amp; WINTER</p>
        <h2 id="living-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          Estimate monthly costs and dress for the cold
        </h2>
        <p className="mt-2 max-w-2xl font-body font-light text-cream">
          Sample presets you can override, converted at the cached exchange rate.
        </p>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Monthly estimate</CardTitle>
          <Badge variant="ink">1 RUB = {CACHED_RUB_INR_RATE.toFixed(2)} INR (CACHED ESTIMATE)</Badge>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-1 font-mono text-xs text-ink">
            HOUSING
            <select
              value={housing}
              onChange={(event) => setHousing(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black"
            >
              <option value="hostel">University hostel ({formatRub(result.hostelMonthly)}/mo)</option>
              <option value="flat">Shared flat</option>
            </select>
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            SHARED FLAT (RUB / MONTH)
            <input
              type="number"
              min="0"
              max="100000"
              step="500"
              value={flatRub}
              disabled={housing !== 'flat'}
              onChange={(event) => setFlatRub(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black disabled:bg-cream disabled:text-ink"
            />
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            FOOD
            <select
              value={food}
              onChange={(event) => setFood(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black"
            >
              <option value="mess">Indian mess</option>
              <option value="cook">Self-cook groceries</option>
            </select>
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            LOCAL METRO / TRANSIT (RUB / MONTH)
            <input type="number" min="0" max="50000" step="100" value={transit}
              onChange={(event) => setTransit(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black" />
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            MOBILE SIM / DATA (RUB / MONTH)
            <input type="number" min="0" max="50000" step="50" value={sim}
              onChange={(event) => setSim(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black" />
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            LAUNDRY / MISC (RUB / MONTH)
            <input type="number" min="0" max="50000" step="100" value={misc}
              onChange={(event) => setMisc(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black" />
          </label>
        </CardContent>
        <CardContent className="border-t border-ink/40">
          <ul className="grid gap-2">
            {result.lines.map(([label, rub]) => (
              <li key={label} className="flex items-baseline justify-between gap-3 border-b border-ink/40 pb-2 text-sm">
                <span className="font-light">{label}</span>
                <span className="font-mono font-medium">{formatRub(rub)} ≈ {formatInr(rub * CACHED_RUB_INR_RATE)}</span>
              </li>
            ))}
            <li className="flex items-baseline justify-between gap-3 border-t-2 border-editorial pt-2">
              <span className="font-display font-bold">MONTHLY TOTAL</span>
              <span className="font-mono font-medium">{formatRub(result.rubTotal)} ≈ {formatInr(result.inrTotal)}</span>
            </li>
          </ul>
          <p className="mt-3 font-mono text-xs text-ink">YEARLY RUN-RATE: {formatInr(result.inrYear)} (12 MONTHS, EXCLUDES TUITION)</p>
          <p className="mt-2 text-xs font-light text-ink">
            Presets are [SAMPLE DATA] starting points. Replace each figure with receipts from the university or a recent tenant before you rely on it.
          </p>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Winter layering guide</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          <div className="flex flex-wrap gap-2">
            {WINTER_STOPS.map((entry) => (
              <Button
                key={entry.label}
                variant={stop === entry.stop ? 'primary' : 'outline'}
                onClick={() => setStop(entry.stop)}
              >
                {entry.label}
              </Button>
            ))}
            <Button
              variant="outline"
              onClick={() => setStop(pickStopForTemp(weather?.tempC))}
            >
              Use current city temperature
            </Button>
          </div>
          <p className="font-mono text-xs text-ink" role="status" aria-live="polite">
            {weatherText}{Number.isFinite(stop) ? ` · chosen stop: ${stop}°C` : ''}
          </p>
          {activeStop ? (
            <ul className="list-disc space-y-1 pl-5 text-sm font-light">
              {activeStop.layers.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm font-light text-ink">Pick a temperature stop to see the layers.</p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
