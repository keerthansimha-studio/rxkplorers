import { createElement, clearNode, formatNumber, setSafeText } from '../utils/sanitize.js';
import { formatInr, rateLineText, sixYearEstimate } from '../utils/collegeMath.js';
import { DESTINATIONS } from '../three/globeFlight.js';

const COLLEGES_URL = './data/colleges.json';
const FETCH_TIMEOUT_MS = 5000;
const MAX_COMPARE = 3;
const MIN_COMPARE = 2;

// Offline stand-in with the same [SAMPLE DATA] figures, used only if the JSON fetch fails.
export const FALLBACK_COLLEGES = [
  {
    dataLabel: '[SAMPLE DATA]', id: 'sechenov-moscow', name: 'Sechenov University', city: 'Moscow',
    destinationId: 'moscow', lat: 55.7558, lon: 37.6173, annualTuitionRub: 340000, hostelRub: 72000,
    yearlyFoodInr: 95000, medium: 'English', nmcStatus: 'NMC listed — verify current cycle',
    indianMess: 'Yes, Indian mess on campus', avgWinterC: -6,
    highlights: ['Teaching hospital attached to the medical faculty', 'Large Indian student community in Moscow', 'Metro access from the main campus'],
    imagePlaceholder: '[SAMPLE DATA] ./assets/placeholders/sechenov-moscow.jpg'
  },
  {
    dataLabel: '[SAMPLE DATA]', id: 'kfu-kazan', name: 'Kazan Federal University', city: 'Kazan',
    destinationId: 'kazan', lat: 55.7961, lon: 49.1064, annualTuitionRub: 265000, hostelRub: 60000,
    yearlyFoodInr: 85000, medium: 'English', nmcStatus: 'NMC listed — verify current cycle',
    indianMess: 'Yes, Indian mess near student hostel', avgWinterC: -9,
    highlights: ['Older university campus with medical clinics', 'Lower annual tuition than Moscow options', 'Direct flight connections from Delhi'],
    imagePlaceholder: '[SAMPLE DATA] ./assets/placeholders/kfu-kazan.jpg'
  },
  {
    dataLabel: '[SAMPLE DATA]', id: 'vsmu-volgograd', name: 'Volgograd State Medical University', city: 'Volgograd',
    destinationId: 'volgograd', lat: 48.7080, lon: 44.5133, annualTuitionRub: 235000, hostelRub: 54000,
    yearlyFoodInr: 80000, medium: 'English', nmcStatus: 'NMC listed — verify current cycle',
    indianMess: 'Yes, Indian student mess on site', avgWinterC: -5,
    highlights: ['Lowest sample tuition in this shortlist', 'Milder average winter than Kazan', 'Clinical training at city hospitals'],
    imagePlaceholder: '[SAMPLE DATA] ./assets/placeholders/vsmu-volgograd.jpg'
  },
  {
    dataLabel: '[SAMPLE DATA]', id: 'spbsmu-st-petersburg', name: 'First Saint Petersburg State Medical University', city: 'Saint Petersburg',
    destinationId: 'st-petersburg', lat: 59.9311, lon: 30.3609, annualTuitionRub: 320000, hostelRub: 68000,
    yearlyFoodInr: 92000, medium: 'English', nmcStatus: 'NMC listed — verify current cycle',
    indianMess: 'Yes, Indian mess two streets from hostel', avgWinterC: -4,
    highlights: ['Long-running medical faculty in the city centre', 'Indian mess options within walking distance', 'Frequent winter daylight variation to plan for'],
    imagePlaceholder: '[SAMPLE DATA] ./assets/placeholders/spbsmu-st-petersburg.jpg'
  }
];

const state = {
  colleges: [],
  selectedIds: [],
  filters: { budget: 0, city: 'all', winter: 'all' }
};

export async function fetchColleges() {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(COLLEGES_URL, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) throw new Error('Empty college data');
    return data;
  } catch {
    return FALLBACK_COLLEGES;
  } finally {
    window.clearTimeout(timer);
  }
}

function getFilteredColleges() {
  const { budget, city, winter } = state.filters;
  return state.colleges.filter((college) => {
    const cost = sixYearEstimate(college);
    if (budget > 0 && cost > budget) return false;
    if (city !== 'all' && college.city !== city) return false;
    if (winter !== 'all' && Number(college.avgWinterC) < Number(winter)) return false;
    return true;
  });
}

function focusCity(college) {
  const destination = DESTINATIONS.find((item) =>
    item.id === college.destinationId || item.name === college.city
  );
  if (!destination) return;
  window.dispatchEvent(new CustomEvent('rx:cityselect', { detail: destination }));
  const focusSection = document.getElementById('city-focus');
  if (focusSection) {
    focusSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function toggleCompare(id) {
  const index = state.selectedIds.indexOf(id);
  if (index >= 0) {
    state.selectedIds.splice(index, 1);
  } else if (state.selectedIds.length < MAX_COMPARE) {
    state.selectedIds.push(id);
  } else {
    setSafeText(
      document.getElementById('compare-help'),
      `You can compare up to ${MAX_COMPARE} universities. Remove one before adding another.`,
      220
    );
    return;
  }
  renderGrid();
  renderTray();
  renderComparison();
}

function buildCollegeCard(college) {
  const cost = formatInr(sixYearEstimate(college));
  const selected = state.selectedIds.includes(college.id);

  const badge = createElement('span', {
    className: 'sample-badge mono',
    text: college.dataLabel || '[SAMPLE DATA]'
  });
  const title = createElement('h3', { className: 'card-title', text: college.name });
  const cityLine = createElement('p', { className: 'card-city mono', text: college.city });
  const costValue = createElement('p', { className: 'card-cost mono', text: cost });
  const costLabel = createElement('p', { className: 'card-cost-label mono', text: '6-YEAR ESTIMATE' });

  const facts = createElement('dl', { className: 'card-facts' });
  const factRows = [
    ['TUITION / YR', `${formatNumber(college.annualTuitionRub)} RUB`],
    ['HOSTEL / YR', `${formatNumber(college.hostelRub)} RUB`],
    ['FOOD / YR', formatInr(college.yearlyFoodInr)],
    ['WINTER AVG', `${college.avgWinterC}°C`],
    ['MEDIUM', college.medium],
    ['INDIAN MESS', college.indianMess],
    ['NMC STATUS', college.nmcStatus]
  ];
  for (const [label, value] of factRows) {
    facts.append(
      createElement('dt', { className: 'mono', text: label }),
      createElement('dd', { text: String(value) })
    );
  }

  const highlights = createElement('ul', { className: 'card-highlights' });
  if (Array.isArray(college.highlights)) {
    for (const item of college.highlights) {
      highlights.append(createElement('li', { text: item }));
    }
  }

  const placeholder = createElement('p', {
    className: 'card-placeholder mono',
    text: college.imagePlaceholder || '[SAMPLE DATA] image placeholder'
  });

  const compareBtn = createElement('button', {
    className: `btn ${selected ? 'btn-primary' : 'btn-outline'} card-btn`,
    text: selected ? 'Selected for compare' : 'Compare'
  }, []);
  compareBtn.type = 'button';
  compareBtn.setAttribute('aria-pressed', String(selected));
  compareBtn.addEventListener('click', () => toggleCompare(college.id));

  const cityBtn = createElement('button', {
    className: 'btn btn-outline card-btn',
    text: 'Focus city'
  });
  cityBtn.type = 'button';
  cityBtn.addEventListener('click', () => focusCity(college));

  const actions = createElement('div', { className: 'card-actions' }, [compareBtn, cityBtn]);

  return createElement('article', { className: 'bento-card panel panel-white' }, [
    badge,
    title,
    cityLine,
    placeholder,
    createElement('div', { className: 'card-cost-block' }, [costLabel, costValue]),
    facts,
    highlights,
    actions
  ]);
}

function renderGrid() {
  const grid = document.getElementById('college-grid');
  const countEl = document.getElementById('filter-count');
  if (!grid) return;
  clearNode(grid);

  const filtered = getFilteredColleges();
  setSafeText(countEl, `${filtered.length} of ${state.colleges.length} shown`, 60);
  if (filtered.length === 0) {
    grid.append(createElement('p', {
      className: 'empty-state panel panel-white',
      text: 'No sample universities match these filters. Raise the budget or widen the winter temperature.'
    }));
    return;
  }
  for (const college of filtered) grid.append(buildCollegeCard(college));
}

function renderTray() {
  const tray = document.getElementById('compare-tray');
  const help = document.getElementById('compare-help');
  const submit = document.getElementById('compare-submit');
  if (!tray) return;
  clearNode(tray);

  const selected = state.selectedIds
    .map((id) => state.colleges.find((college) => college.id === id))
    .filter(Boolean);

  for (const college of selected) {
    const removeBtn = createElement('button', {
      className: 'tray-chip mono',
      text: `${college.city} ×`
    });
    removeBtn.type = 'button';
    removeBtn.setAttribute('aria-label', `Remove ${college.name} from comparison`);
    removeBtn.addEventListener('click', () => toggleCompare(college.id));
    tray.append(removeBtn);
  }

  if (submit) submit.disabled = selected.length < MIN_COMPARE;
  if (help) {
    if (selected.length < MIN_COMPARE) {
      setSafeText(help, `Select ${MIN_COMPARE - selected.length} more university to compare.`, 220);
    } else {
      setSafeText(help, `${selected.length} universities selected. Open the table below to compare them.`, 220);
    }
  }
}

function buildComparisonColumn(college) {
  const rows = [
    ['6-YEAR ESTIMATE', formatInr(sixYearEstimate(college))],
    ['ANNUAL TUITION', `${formatNumber(college.annualTuitionRub)} RUB`],
    ['HOSTEL / YEAR', `${formatNumber(college.hostelRub)} RUB`],
    ['FOOD / YEAR', formatInr(college.yearlyFoodInr)],
    ['WINTER AVERAGE', `${college.avgWinterC}°C`],
    ['INDIAN MESS', college.indianMess],
    ['MEDIUM', college.medium],
    ['NMC STATUS', college.nmcStatus]
  ];
  const dl = createElement('dl', { className: 'compare-col-list' });
  for (const [label, value] of rows) {
    dl.append(
      createElement('dt', { className: 'mono', text: label }),
      createElement('dd', { text: String(value) })
    );
  }
  return createElement('section', { className: 'compare-col panel panel-white' }, [
    createElement('span', { className: 'sample-badge mono', text: '[SAMPLE DATA]' }),
    createElement('h3', { className: 'compare-col-title', text: college.name }),
    createElement('p', { className: 'card-city mono', text: college.city }),
    dl
  ]);
}

function renderComparison() {
  const result = document.getElementById('compare-result');
  if (!result) return;
  clearNode(result);
  const selected = state.selectedIds
    .map((id) => state.colleges.find((college) => college.id === id))
    .filter(Boolean);
  if (selected.length < MIN_COMPARE) return;

  const columns = createElement('div', {
    className: `compare-columns count-${selected.length}`
  });
  for (const college of selected) columns.append(buildComparisonColumn(college));

  const note = createElement('p', {
    className: 'compare-note mono',
    text: 'Estimate = 6 × ((tuition + hostel) × active rate + annual food). Visa and flights are handled in the budget calculator.'
  });
  result.append(columns, note);
}

function bindFilters() {
  const form = document.getElementById('college-filters');
  if (!form) return;
  const budget = document.getElementById('filter-budget');
  const city = document.getElementById('filter-city');
  const winter = document.getElementById('filter-winter');

  const update = () => {
    state.filters.budget = Number(budget?.value) || 0;
    state.filters.city = city?.value || 'all';
    state.filters.winter = winter?.value || 'all';
    renderGrid();
  };

  form.addEventListener('change', update);
  form.addEventListener('reset', () => {
    window.setTimeout(update, 0);
  });

  const submit = document.getElementById('compare-submit');
  if (submit) submit.addEventListener('click', renderComparison);
}

function syncRateNote() {
  const note = document.getElementById('explore-rate-note');
  if (note) setSafeText(note, `SIX-YEAR ESTIMATE · ${rateLineText().toUpperCase()} · TUITION + HOSTEL + FOOD`, 180);
}

export async function initColleges() {
  state.colleges = await fetchColleges();
  bindFilters();
  syncRateNote();
  renderGrid();
  renderTray();
  renderComparison();
  window.addEventListener('rx:fxupdate', () => {
    syncRateNote();
    renderGrid();
    renderComparison();
  });
}
