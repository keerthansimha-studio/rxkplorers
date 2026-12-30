import { createElement, clearNode, formatNumber, setSafeText } from '../utils/sanitize.js';
import { formatInr, rateLineText, sixYearEstimate } from '../utils/collegeMath.js';

const IST_ZONE = 'Asia/Kolkata';
const RUSSIA_ZONE = 'Europe/Moscow';
const FETCH_TIMEOUT_MS = 5000;
const CACHE_TTL_MS = 10 * 60 * 1000;
const COLLEGES_URL = './data/colleges.json';

const weatherCache = new Map();
let activeController = null;
let activeCity = null;
let lastCollege = null;
let colleges = [];

function formatClock(timeZone) {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}

function startClocks() {
  const istEl = document.getElementById('clock-ist');
  const cityEl = document.getElementById('clock-city');
  const tick = () => {
    if (istEl) setSafeText(istEl, formatClock(IST_ZONE), 16);
    if (cityEl) setSafeText(cityEl, formatClock(RUSSIA_ZONE), 16);
  };
  tick();
  window.setInterval(() => {
    if (!document.hidden) tick();
  }, 1000);
}

function buildWeatherUrl(city) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(city.lat));
  url.searchParams.set('longitude', String(city.lon));
  url.searchParams.set('current', 'temperature_2m');
  url.searchParams.set('timezone', 'auto');
  return url.href;
}

async function fetchWithTimeout(url, timeoutMs = FETCH_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchTemperature(city, college) {
  const cached = weatherCache.get(city.id);
  if (cached && Date.now() - cached.time < CACHE_TTL_MS) return cached.data;

  if (activeController) activeController.abort();
  const controller = new AbortController();
  activeController = controller;
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(buildWeatherUrl(city), { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const temp = data?.current?.temperature_2m;
    if (!Number.isFinite(Number(temp))) throw new Error('Missing temperature');
    const result = { temp: Number(temp), live: true };
    weatherCache.set(city.id, { time: Date.now(), data: result });
    return result;
  } catch {
    const fallbackTemp = Number(college?.avgWinterC);
    const result = {
      temp: Number.isFinite(fallbackTemp) ? fallbackTemp : null,
      live: false
    };
    weatherCache.set(city.id, { time: Date.now(), data: result });
    return result;
  } finally {
    window.clearTimeout(timer);
    if (activeController === controller) activeController = null;
  }
}

function renderProofTemp(result, college) {
  const tempEl = document.getElementById('proof-temp');
  const sourceEl = document.getElementById('proof-source');
  const statusEl = document.getElementById('proof-status');
  const noteEl = document.getElementById('city-focus-note');

  if (result.temp === null) {
    setSafeText(tempEl, 'Unavailable', 40);
    setSafeText(statusEl, 'Weather service unavailable; check again later.', 180);
    if (noteEl) setSafeText(noteEl, 'Live weather is unavailable right now. University sample data is shown below.', 240);
    return;
  }

  const rounded = Math.round(result.temp);
  const label = `${rounded > 0 ? '+' : ''}${rounded}°C`;
  setSafeText(tempEl, label, 16);

  if (result.live) {
    setSafeText(sourceEl, 'SOURCE · OPEN-METEO LIVE', 60);
    setSafeText(statusEl, `Live temperature for ${activeCity?.name || 'selected city'}.`, 180);
    if (noteEl) {
      setSafeText(noteEl, `Current temperature from open-meteo.com: ${label}. Annual tuition and hostel figures below are [SAMPLE DATA].`, 240);
    }
  } else {
    setSafeText(sourceEl, 'SOURCE · CACHED WINTER AVERAGE', 60);
    setSafeText(statusEl, 'Offline or timed out after 5s. Showing cached average winter temperature.', 180);
    if (noteEl) {
      setSafeText(noteEl, `Live weather timed out after 5 seconds. Showing the [SAMPLE DATA] average winter temperature (${label}) for ${college?.city || 'this city'}.`, 240);
    }
  }
}

function renderFocusCard(college) {
  const container = document.getElementById('city-focus-card');
  if (!container) return;
  clearNode(container);

  if (!college) {
    container.append(createElement('p', { text: 'No sample university matches this city yet.' }));
    return;
  }

  const cost = formatInr(sixYearEstimate(college));
  const badge = createElement('span', {
    className: 'sample-badge mono',
    text: '[SAMPLE DATA]'
  });
  const title = createElement('h3', { className: 'focus-card-title', text: college.name });
  const metaRows = [
    ['6-YEAR ESTIMATE', `${cost} at ${rateLineText()}`],
    ['TUITION / YEAR', `${formatNumber(college.annualTuitionRub)} RUB`],
    ['HOSTEL / YEAR', `${formatNumber(college.hostelRub)} RUB`],
    ['FOOD / YEAR', formatInr(college.yearlyFoodInr)],
    ['WINTER AVERAGE', `${college.avgWinterC}°C`],
    ['INDIAN MESS', college.indianMess],
    ['MEDIUM', college.medium],
    ['NMC STATUS', college.nmcStatus]
  ];

  const list = createElement('dl', { className: 'focus-card-list' });
  for (const [label, value] of metaRows) {
    list.append(
      createElement('dt', { className: 'mono', text: label }),
      createElement('dd', { text: String(value) })
    );
  }

  const card = createElement('article', { className: 'focus-card-inner panel panel-white' }, [
    badge,
    title,
    list
  ]);
  container.append(card);
}

async function handleCitySelection(city) {
  if (!city) return;
  activeCity = city;

  const cityLabel = document.getElementById('proof-city-label');
  if (cityLabel) setSafeText(cityLabel, `RUSSIA / ${city.name.toUpperCase()}`, 60);

  const college = colleges.find((item) => item.destinationId === city.id || item.city === city.name);
  lastCollege = college || null;
  renderFocusCard(college);

  const noteEl = document.getElementById('city-focus-note');
  if (noteEl) setSafeText(noteEl, 'Reading live temperature from open-meteo.com…', 240);

  const result = await fetchTemperature(city, college);
  if (activeCity && activeCity.id === city.id) {
    renderProofTemp(result, college);
    window.dispatchEvent(new CustomEvent('rx:weathertemp', {
      detail: {
        cityId: city.id,
        city: city.name,
        tempC: result.temp,
        live: Boolean(result.live),
        avgWinterC: college ? college.avgWinterC : null
      }
    }));
  }
}

async function loadColleges() {
  try {
    const data = await fetchWithTimeout(COLLEGES_URL);
    if (Array.isArray(data)) colleges = data;
  } catch {
    colleges = [];
  }
}

export async function initLiveRussia() {
  startClocks();
  await loadColleges();

  window.addEventListener('rx:cityselect', (event) => {
    handleCitySelection(event.detail);
  });
  window.addEventListener('rx:fxupdate', () => {
    if (lastCollege) renderFocusCard(lastCollege);
  });

  // Show a live baseline for Moscow before the visitor selects another city.
  await handleCitySelection({ id: 'moscow', name: 'Moscow', lat: 55.7558, lon: 37.6173 });
}
