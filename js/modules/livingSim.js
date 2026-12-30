import { formatInr, getActiveRubInrRate, rateBadgeText } from '../utils/collegeMath.js';
import { createElement, clearNode, formatNumber, setSafeText } from '../utils/sanitize.js';

const MESS_RUB_MONTH = 9000;
const COOK_RUB_MONTH = 6500;

const WINTER_STOPS = Object.freeze([
  {
    stop: 0,
    label: '0°C',
    base: 'Base: long-sleeve thermal top and thermal leggings.',
    mid: 'Mid layer: fleece jacket or wool sweater.',
    outer: 'Outer shell: windproof light jacket with hood.',
    boot: 'Boots: water-resistant shoes with warm socks.'
  },
  {
    stop: -5,
    label: '-5°C',
    base: 'Base: full thermal set, top and leggings.',
    mid: 'Mid layer: fleece plus a wool sweater.',
    outer: 'Outer shell: insulated winter coat with a hood.',
    boot: 'Boots: insulated waterproof boots with wool socks.'
  },
  {
    stop: -15,
    label: '-15°C',
    base: 'Base: heavyweight thermal set.',
    mid: 'Mid layers: two fleece or wool layers.',
    outer: 'Outer shell: down or thick insulated parka with a covering hood.',
    boot: 'Boots: winter boots built for deep cold with thick wool socks.'
  },
  {
    stop: -25,
    label: '-25°C',
    base: 'Base: heavyweight thermal set, top and bottom.',
    mid: 'Mid layers: two insulating layers plus a scarf.',
    outer: 'Outer shell: expedition-style down parka with hood and insulated gloves.',
    boot: 'Boots: extreme-cold boots with felt liners.'
  }
]);

let collegesList = [];
let lastWeather = null;
let activeStop = null;

function housingRub(inputs, colleges) {
  if (inputs.housing !== 'flat') {
    const college = colleges.find((item) => item.id === inputs.collegeId);
    const annual = college ? Number(college.hostelRub) || 0 : 72000;
    return Math.round(annual / 12);
  }
  return Math.max(0, Math.min(Number(inputs.flatRub) || 0, 100000));
}

function computeMonthly(inputs, colleges) {
  const rate = getActiveRubInrRate();
  const housing = housingRub(inputs, colleges);
  const food = inputs.food === 'cook' ? COOK_RUB_MONTH : MESS_RUB_MONTH;
  const transit = Math.max(0, Math.min(Number(inputs.transitRub) || 0, 50000));
  const sim = Math.max(0, Math.min(Number(inputs.simRub) || 0, 50000));
  const misc = Math.max(0, Math.min(Number(inputs.miscRub) || 0, 50000));
  const rubTotal = housing + food + transit + sim + misc;
  return {
    rate,
    lines: [
      ['HOUSING', housing],
      ['FOOD', food],
      ['LOCAL METRO / TRANSIT', transit],
      ['MOBILE SIM / DATA', sim],
      ['LAUNDRY / MISC', misc]
    ],
    rubTotal,
    inrTotal: Math.round(rubTotal * rate),
    inrYear: Math.round(rubTotal * rate * 12)
  };
}

function renderOutput(container, result, housingLabel) {
  if (!container) return;
  clearNode(container);
  const list = createElement('ul', { className: 'living-lines' });
  for (const [label, rub] of result.lines) {
    list.append(createElement('li', { className: 'living-line' }, [
      createElement('span', { className: 'living-line-label', text: label }),
      createElement('span', { className: 'living-line-value mono', text: `${formatNumber(rub)} RUB ≈ ${formatInr(rub * result.rate)}` })
    ]));
  }
  list.append(createElement('li', { className: 'living-line living-line-total' }, [
    createElement('span', { className: 'living-line-label', text: 'MONTHLY TOTAL' }),
    createElement('span', { className: 'living-line-value mono', text: `${formatNumber(result.rubTotal)} RUB ≈ ${formatInr(result.inrTotal)}` })
  ]));
  container.append(
    createElement('p', {
      className: 'filter-label mono',
      text: `MONTHLY ESTIMATE · 1 RUB = ${result.rate.toFixed(2)} INR (${rateBadgeText()}) · ${housingLabel}`
    }),
    list,
    createElement('p', {
      className: 'living-year mono',
      text: `YEARLY RUN-RATE: ${formatInr(result.inrYear)} (12 MONTHS, EXCLUDES TUITION)`
    }),
    createElement('p', {
      className: 'living-note',
      text: 'Presets are [SAMPLE DATA] starting points. Replace each figure with receipts from the university or a recent tenant before you rely on it.'
    })
  );
}

function readInputs() {
  return {
    housing: document.getElementById('living-housing')?.value || 'hostel',
    flatRub: document.getElementById('living-flat')?.value || '0',
    food: document.getElementById('living-food')?.value || 'mess',
    transitRub: document.getElementById('living-transit')?.value || '0',
    simRub: document.getElementById('living-sim')?.value || '0',
    miscRub: document.getElementById('living-misc')?.value || '0',
    collegeId: document.getElementById('budget-college')?.value || ''
  };
}

function recalculate(colleges) {
  const inputs = readInputs();
  const result = computeMonthly(inputs, colleges);
  const college = colleges.find((item) => item.id === inputs.collegeId);
  const hostelRub = college ? Math.round((Number(college.hostelRub) || 0) / 12) : 6000;
  const housingLabel = inputs.housing === 'flat'
    ? `SHARED FLAT ${formatNumber(Math.max(0, Math.min(Number(inputs.flatRub) || 0, 100000)))} RUB/MO`
    : `UNIVERSITY HOSTEL ${formatNumber(hostelRub)} RUB/MO`;
  renderOutput(document.getElementById('living-output'), result, housingLabel);
}

function syncHostelOption(colleges) {
  const select = document.getElementById('living-housing');
  if (!select) return;
  const collegeId = document.getElementById('budget-college')?.value || '';
  const college = colleges.find((item) => item.id === collegeId);
  const hostelRub = college ? Math.round((Number(college.hostelRub) || 0) / 12) : 6000;
  const option = select.querySelector('option[value="hostel"]');
  if (option) option.textContent = `University hostel (about ${formatNumber(hostelRub)} RUB / month, [SAMPLE DATA])`;
}

function renderWinterGuide(container, stop) {
  if (!container) return;
  clearNode(container);
  const entry = WINTER_STOPS.find((item) => item.stop === stop);
  if (!entry) {
    setSafeText(container, 'Pick a temperature stop to see the layers.', 120);
    return;
  }
  const list = createElement('ul', { className: 'winter-layers' });
  for (const line of [entry.base, entry.mid, entry.outer, entry.boot]) {
    list.append(createElement('li', { text: line }));
  }
  container.append(
    createElement('p', { className: 'winter-stop mono', text: `LAYERING STOP ${entry.label}` }),
    list
  );
}

function weatherLabel() {
  if (!lastWeather) return '';
  const source = lastWeather.live ? 'LIVE' : 'CACHED WINTER AVERAGE';
  const rounded = Math.round(lastWeather.tempC);
  return `${lastWeather.city}: ${rounded > 0 ? '+' : ''}${rounded}°C (${source})`;
}

function pickStopForTemp(tempC) {
  if (tempC >= 0) return 0;
  if (tempC >= -5) return -5;
  if (tempC >= -15) return -15;
  return -25;
}

function syncLiveReadout() {
  const live = document.getElementById('winter-live');
  if (!live) return;
  if (!lastWeather) {
    setSafeText(live, 'No city temperature read yet. Select a city above, then use the button.', 160);
    return;
  }
  setSafeText(live, `${weatherLabel()} · chosen stop: ${activeStop === null ? 'none' : `${activeStop}°C`}`, 180);
}

export function initLivingSim(colleges) {
  collegesList = Array.isArray(colleges) ? colleges : [];
  const form = document.getElementById('living-form');
  if (!form) return;

  const housing = document.getElementById('living-housing');
  const flat = document.getElementById('living-flat');
  if (housing && flat) {
    housing.addEventListener('change', () => {
      flat.disabled = housing.value !== 'flat';
    });
  }

  form.addEventListener('input', () => recalculate(collegesList));
  form.addEventListener('change', () => recalculate(collegesList));

  window.addEventListener('rx:fxupdate', () => recalculate(collegesList));
  window.addEventListener('rx:budgetupdate', () => {
    syncHostelOption(collegesList);
    recalculate(collegesList);
  });

  const chips = document.getElementById('winter-chips');
  if (chips) {
    for (const stop of WINTER_STOPS) {
      const chip = createElement('button', { className: 'chip winter-chip mono', text: stop.label });
      chip.type = 'button';
      chip.addEventListener('click', () => {
        activeStop = stop.stop;
        renderWinterGuide(document.getElementById('winter-guide'), stop.stop);
        syncLiveReadout();
      });
      chips.append(chip);
    }
    const liveBtn = createElement('button', { className: 'chip winter-chip mono', text: 'Use current city temperature' });
    liveBtn.type = 'button';
    liveBtn.addEventListener('click', () => {
      if (!lastWeather || lastWeather.tempC === null) {
        setSafeText(document.getElementById('winter-live'), 'No city temperature read yet. Select a city above, then use the button.', 160);
        return;
      }
      activeStop = pickStopForTemp(lastWeather.tempC);
      renderWinterGuide(document.getElementById('winter-guide'), activeStop);
      syncLiveReadout();
    });
    chips.append(liveBtn);
  }

  window.addEventListener('rx:weathertemp', (event) => {
    lastWeather = event.detail || null;
    syncLiveReadout();
  });

  syncHostelOption(collegesList);
  recalculate(collegesList);
  renderWinterGuide(document.getElementById('winter-guide'), null);
  syncLiveReadout();
}
