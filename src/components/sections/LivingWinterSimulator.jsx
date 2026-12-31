import { useMemo, useState } from 'react';
import { Badge } from '../ui/Badge.jsx';
import { useTranslation } from 'react-i18next';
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
  const { t } = useTranslation();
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
      ['Housing', housingRub],
      ['Food', foodRub],
      ['Local metro / transit', clamped(transit, 50000)],
      ['Mobile sim / data', clamped(sim, 50000)],
      ['Laundry / misc', clamped(misc, 50000)]
    ];
    const rubTotal = lines.reduce((sum, [, rub]) => sum + rub, 0);
    return { lines, rubTotal, inrTotal: Math.round(rubTotal * CACHED_RUB_INR_RATE), inrYear: Math.round(rubTotal * CACHED_RUB_INR_RATE * 12), hostelMonthly };
  }, [housing, flatRub, food, transit, sim, misc, colleges]);

  const activeStop = WINTER_STOPS.find((entry) => entry.stop === stop);
  const weatherText = weather && Number.isFinite(weather.tempC)
    ? t('living.weatherLine', {
      city: weather.city,
      temp: `${Math.round(weather.tempC) > 0 ? '+' : ''}${Math.round(weather.tempC)}°C`,
      source: weather.live ? t('living.liveSource') : t('living.cachedSource')
    })
    : t('living.weatherEmpty');

  return (
    <section id="living" aria-labelledby="living-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs">{t('living.kicker')}</p>
        <h2 id="living-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          {t('living.title')}
        </h2>
        <p className="mt-2 max-w-2xl font-body text-cream">
          {t('living.intro')}
        </p>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>{t('living.monthly')}</CardTitle>
          <Badge variant="ink">1 RUB = {CACHED_RUB_INR_RATE.toFixed(2)} INR (cached estimate)</Badge>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {t('living.housing')}
            <select
              value={housing}
              onChange={(event) => setHousing(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black"
            >
              <option value="hostel">{t('living.hostelOption', { rub: formatRub(result.hostelMonthly) })}</option>
              <option value="flat">{t('living.flatOption')}</option>
            </select>
          </label>
          <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {t('living.flatInput')}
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
          <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {t('living.food')}
            <select
              value={food}
              onChange={(event) => setFood(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black"
            >
              <option value="mess">{t('living.messOption')}</option>
              <option value="cook">{t('living.cookOption')}</option>
            </select>
          </label>
          <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {t('living.transit')}
            <input type="number" min="0" max="50000" step="100" value={transit}
              onChange={(event) => setTransit(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black" />
          </label>
          <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {t('living.sim')}
            <input type="number" min="0" max="50000" step="50" value={sim}
              onChange={(event) => setSim(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black" />
          </label>
          <label className="grid grid-cols-1 gap-1 font-mono text-xs text-ink">
            {t('living.misc')}
            <input type="number" min="0" max="50000" step="100" value={misc}
              onChange={(event) => setMisc(event.target.value)}
              className="min-h-[44px] border border-editorial bg-white px-3 font-mono text-sm text-black" />
          </label>
        </CardContent>
        <CardContent className="border-t border-ink/40">
          <ul className="grid grid-cols-1 gap-2">
            {result.lines.map(([label, rub]) => (
              <li key={label} className="flex items-baseline justify-between gap-3 border-b border-ink/40 pb-2 text-sm">
                <span>{label}</span>
                <span className="font-mono font-medium">{formatRub(rub)} ≈ {formatInr(rub * CACHED_RUB_INR_RATE)}</span>
              </li>
            ))}
            <li className="flex items-baseline justify-between gap-3 border-t-2 border-editorial pt-2">
              <span className="font-display font-bold">{t('living.total')}</span>
              <span className="font-mono font-medium">{formatRub(result.rubTotal)} ≈ {formatInr(result.inrTotal)}</span>
            </li>
          </ul>
          <p className="mt-3 font-mono text-xs text-ink">{t('living.yearly', { inr: formatInr(result.inrYear) })}</p>
          <p className="mt-2 text-xs text-ink">
            {t('living.presetNote')}
          </p>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>{t('living.winter')}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3">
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
              {t('living.useCurrent')}
            </Button>
          </div>
          <p className="font-mono text-xs text-ink" role="status" aria-live="polite">
            {weatherText}{Number.isFinite(stop) ? t('living.chosenStop', { stop }) : ''}
          </p>
          {activeStop ? (
            <ul className="list-disc space-y-1 pl-5 text-sm">
              {activeStop.layers.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink">{t('living.layersPrompt')}</p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
