import { createElement, clearNode, createSafeWhatsAppShareLink, formatNumber, sanitizeText, setSafeText } from '../utils/sanitize.js';
import {
  CACHED_RUB_INR_RATE,
  formatInr,
  getActiveRubInrRate,
  isRateLive,
  rateBadgeText,
  rateLineText,
  setActiveRubInrRate
} from '../utils/collegeMath.js';
import { setSharedValue, dispatchSharedEvent } from '../utils/state.js';
import { fetchColleges, FALLBACK_COLLEGES } from './colleges.js';

const FX_URL = 'https://open.er-api.com/v6/latest/RUB';
const FETCH_TIMEOUT_MS = 5000;
const YEARS = 6;

function clampAmount(value) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return 0;
  return Math.min(number, 20000000);
}

const INT_PARAM_RE = /^\d{1,7}$/;
const HOUSING_MODES = new Set(['uni', 'custom']);

/**
 * Parse ?c=&h=&hc=&f=&t= share params. Each param is validated independently:
 * unknown values are discarded, never rendered raw or trusted.
 */
export function parseQuoteParams(search, colleges) {
  let params;
  try {
    params = new URLSearchParams(search || '');
  } catch {
    return null;
  }
  const quote = { collegeId: null, hostelMode: null, hostelCustom: null, foodCustom: null, travel: null };
  const c = sanitizeText(params.get('c') || '', 60);
  if (c && colleges.some((item) => item.id === c)) quote.collegeId = c;
  const h = sanitizeText(params.get('h') || '', 10);
  if (HOUSING_MODES.has(h)) quote.hostelMode = h;
  const hc = sanitizeText(params.get('hc') || '', 10);
  if (INT_PARAM_RE.test(hc) && Number(hc) <= 2000000) quote.hostelCustom = Number(hc);
  const f = sanitizeText(params.get('f') || '', 10);
  if (INT_PARAM_RE.test(f) && Number(f) <= 2000000) quote.foodCustom = Number(f);
  const t = sanitizeText(params.get('t') || '', 10);
  if (INT_PARAM_RE.test(t) && Number(t) <= 1000000) quote.travel = Number(t);
  const applied = Object.values(quote).some((value) => value !== null);
  return applied ? quote : null;
}

function buildQuoteUrl(collegeId, quote) {
  try {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('c', collegeId);
    url.searchParams.set('h', quote.hostelMode);
    if (quote.hostelCustom !== null) url.searchParams.set('hc', String(quote.hostelCustom));
    if (quote.foodCustom !== null) url.searchParams.set('f', String(quote.foodCustom));
    url.searchParams.set('t', String(quote.travel));
    return url.href;
  } catch {
    return '';
  }
}

function buildQuote(inputs) {
  return {
    hostelMode: inputs.hostelMode === 'custom' ? 'custom' : 'uni',
    hostelCustom: inputs.hostelMode === 'custom' ? Math.round(clampAmount(inputs.hostelCustom)) : null,
    foodCustom: inputs.foodMode === 'custom' ? Math.round(clampAmount(inputs.foodCustom)) : null,
    travel: Math.round(clampAmount(inputs.travel))
  };
}

function buildShareBrief(college, calc, quoteUrl) {
  return [
    '6-year MBBS budget quote (RxKplorers):',
    `University: ${college.name}, ${college.city} [SAMPLE DATA]`,
    `Tuition: ${formatInr(calc.totals.tuition)} over 6 years`,
    `Housing: ${formatInr(calc.totals.hostel)} over 6 years`,
    `Food: ${formatInr(calc.totals.food)} over 6 years`,
    `Visa and flights: ${formatInr(calc.totals.travel)} over 6 years`,
    `Six-year total: ${formatInr(calc.totals.total)}`,
    `Rate: ${rateLineText()}`,
    `Open this exact quote: ${quoteUrl}`
  ].join('\n');
}

let lastQuoteUrl = '';

function updateQuoteControls(brief) {
  const shareAnchor = document.getElementById('share-quote-link');
  const output = document.getElementById('quote-link-out');
  if (lastQuoteUrl && output) setSafeText(output, lastQuoteUrl, 400);
  if (shareAnchor && lastQuoteUrl) {
    const shareHref = createSafeWhatsAppShareLink(brief);
    if (shareHref) {
      shareAnchor.setAttribute('href', shareHref);
      shareAnchor.removeAttribute('aria-disabled');
    } else {
      shareAnchor.setAttribute('aria-disabled', 'true');
    }
  }
}

async function loadLiveRate() {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(FX_URL, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const inr = Number(data?.rates?.INR);
    if (!Number.isFinite(inr) || inr <= 0) throw new Error('Missing INR rate');
    if (!setActiveRubInrRate(inr, true)) throw new Error('Implausible INR rate');
    setSharedValue('fxRate', inr.toFixed(4));
    dispatchSharedEvent('rx:fxupdate', { rate: getActiveRubInrRate(), live: true });
    return true;
  } catch {
    setActiveRubInrRate(CACHED_RUB_INR_RATE, false);
    setSharedValue('fxRate', String(CACHED_RUB_INR_RATE));
    dispatchSharedEvent('rx:fxupdate', { rate: CACHED_RUB_INR_RATE, live: false });
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

function calculate(college, inputs) {
  const rate = getActiveRubInrRate();
  const tuitionRubAnnual = Number(college.annualTuitionRub) || 0;
  const hostelRubAnnual = inputs.hostelMode === 'custom' ? null : (Number(college.hostelRub) || 0);
  const tuitionAnnualInr = Math.round(tuitionRubAnnual * rate);
  const hostelAnnualInr = inputs.hostelMode === 'custom'
    ? clampAmount(inputs.hostelCustom)
    : Math.round((Number(college.hostelRub) || 0) * rate);
  const foodAnnualInr = inputs.foodMode === 'custom'
    ? clampAmount(inputs.foodCustom)
    : Math.round(Number(college.yearlyFoodInr) || 0);
  const travelAnnualInr = clampAmount(inputs.travel);
  const annualTotal = tuitionAnnualInr + hostelAnnualInr + foodAnnualInr + travelAnnualInr;

  const rows = [];
  for (let year = 1; year <= YEARS; year++) {
    rows.push({
      year,
      tuitionRubAnnual,
      hostelRubAnnual,
      tuitionAnnualInr,
      hostelAnnualInr,
      foodAnnualInr,
      travelAnnualInr,
      annualTotal
    });
  }

  return {
    rows,
    rate,
    rateLive: isRateLive(),
    totals: {
      tuition: tuitionAnnualInr * YEARS,
      hostel: hostelAnnualInr * YEARS,
      food: foodAnnualInr * YEARS,
      travel: travelAnnualInr * YEARS,
      total: annualTotal * YEARS
    }
  };
}

function renderBreakdown(calc, college) {
  const output = document.getElementById('budget-output');
  if (!output) return;
  clearNode(output);

  const headerLabels = ['YEAR', 'TUITION (RUB)', 'HOSTEL (RUB)', 'TUITION (INR)', 'HOSTEL (INR)', 'FOOD (INR)', 'VISA + FLIGHT (INR)', 'TOTAL (INR)'];
  const thead = createElement('thead');
  const headRow = createElement('tr', { className: 'mono' });
  for (const label of headerLabels) headRow.append(createElement('th', { attrs: { scope: 'col' }, text: label }));
  thead.append(headRow);

  const tbody = createElement('tbody');
  for (const row of calc.rows) {
    const tr = createElement('tr');
    const cells = [
      String(row.year),
      row.tuitionRubAnnual === null ? '-' : formatNumber(row.tuitionRubAnnual),
      row.hostelRubAnnual === null ? '-' : formatNumber(row.hostelRubAnnual),
      formatInr(row.tuitionAnnualInr),
      formatInr(row.hostelAnnualInr),
      formatInr(row.foodAnnualInr),
      formatInr(row.travelAnnualInr),
      formatInr(row.annualTotal)
    ];
    for (let i = 0; i < cells.length; i++) {
      tr.append(createElement(i === 0 ? 'th' : 'td', {
        attrs: i === 0 ? { scope: 'row' } : {},
        className: 'mono',
        text: cells[i]
      }));
    }
    tbody.append(tr);
  }

  const table = createElement('table', { className: 'budget-table' }, [thead, tbody]);
  const totalBlock = createElement('div', { className: 'budget-total' }, [
    createElement('p', { className: 'budget-total-label mono', text: 'SIX-YEAR TOTAL (INR)' }),
    createElement('p', { className: 'budget-total-value mono', text: formatInr(calc.totals.total) }),
    createElement('p', {
      className: 'budget-total-note mono',
      text: `Tuition ${formatInr(calc.totals.tuition)} · Hostel ${formatInr(calc.totals.hostel)} · Food ${formatInr(calc.totals.food)} · Visa and flights ${formatInr(calc.totals.travel)}`
    })
  ]);

  output.append(
    createElement('p', {
      className: 'filter-label mono print-college',
      text: `ACTIVE UNIVERSITY: ${college.name}, ${college.city} [SAMPLE DATA]`
    }),
    createElement('div', { className: 'panel panel-white budget-table-wrap' }, [table]),
    totalBlock
  );
}

export function buildBudgetSummary(college, calc) {
  return `MBBS Russia 6-year estimate for ${college.name} (${college.city}): ${formatInr(calc.totals.total)} total at ${rateLineText()}. Tuition ${formatInr(calc.totals.tuition)}, hostel ${formatInr(calc.totals.hostel)}, food ${formatInr(calc.totals.food)}, visa and flights ${formatInr(calc.totals.travel)}. [SAMPLE DATA]`;
}

function readInputs() {
  return {
    hostelMode: document.getElementById('budget-hostel')?.value || 'hostel',
    hostelCustom: document.getElementById('budget-hostel-custom')?.value || '0',
    foodMode: document.getElementById('budget-food')?.value || 'sample',
    foodCustom: document.getElementById('budget-food-custom')?.value || '0',
    travel: document.getElementById('budget-travel')?.value || '0'
  };
}

function syncCustomFieldState() {
  const hostelMode = document.getElementById('budget-hostel')?.value;
  const foodMode = document.getElementById('budget-food')?.value;
  const hostelField = document.getElementById('budget-hostel-custom');
  const foodField = document.getElementById('budget-food-custom');
  if (hostelField) hostelField.disabled = hostelMode !== 'custom';
  if (foodField) foodField.disabled = foodMode !== 'custom';
}

function recalculate(colleges) {
  const fxStatus = document.getElementById('fx-status');
  if (fxStatus) {
    setSafeText(
      fxStatus,
      `RUB TO INR · ${rateLineText()} · 5-SECOND FETCH WINDOW`,
      140
    );
  }

  const select = document.getElementById('budget-college');
  const college = colleges.find((item) => item.id === select?.value) || colleges[0];
  if (!college) return;

  const inputs = readInputs();
  const calc = calculate(college, inputs);
  renderBreakdown(calc, college);

  const quote = buildQuote(inputs);
  lastQuoteUrl = buildQuoteUrl(college.id, quote);
  const brief = buildShareBrief(college, calc, lastQuoteUrl);
  updateQuoteControls(brief);

  const summary = buildBudgetSummary(college, calc);
  setSharedValue('budgetSummary', summary);
  setSharedValue('targetCollegeId', college.id);
  setSharedValue('fxRateLive', String(calc.rateLive));
  dispatchSharedEvent('rx:budgetupdate', {
    summary,
    totalInr: calc.totals.total,
    rate: calc.rate,
    rateLive: calc.rateLive,
    rateBadge: rateBadgeText(),
    collegeId: college.id,
    breakdown: calc.totals
  });
}

export async function initBudgetCalc(colleges) {
  const list = (colleges && colleges.length ? colleges : await fetchColleges()) || FALLBACK_COLLEGES;
  const select = document.getElementById('budget-college');
  if (select) {
    clearNode(select);
    for (const college of list) {
      select.append(createElement('option', {
        attrs: { value: college.id },
        text: `${college.name}, ${college.city} [SAMPLE DATA]`
      }));
    }
  }

  const form = document.getElementById('budget-form');
  if (form) {
    form.addEventListener('input', () => {
      syncCustomFieldState();
      recalculate(list);
    });
    form.addEventListener('change', () => {
      syncCustomFieldState();
      recalculate(list);
    });
  }

  const printButton = document.getElementById('print-fee-sheet');
  if (printButton) {
    printButton.addEventListener('click', () => window.print());
  }

  const copyButton = document.getElementById('copy-quote-link');
  if (copyButton) {
    copyButton.addEventListener('click', async () => {
      const statusEl = document.getElementById('quote-status');
      if (!lastQuoteUrl) return;
      try {
        await window.navigator.clipboard.writeText(lastQuoteUrl);
        setSafeText(statusEl, 'Quote link copied to clipboard.', 120);
      } catch {
        setSafeText(statusEl, 'Clipboard access was blocked. Copy the full link shown below by hand.', 140);
      }
    });
  }

  const quote = parseQuoteParams(window.location.search, list);
  if (quote) {
    if (quote.collegeId && select) select.value = quote.collegeId;
    if (quote.hostelMode) {
      const hostelSelect = document.getElementById('budget-hostel');
      if (hostelSelect) hostelSelect.value = quote.hostelMode === 'custom' ? 'custom' : 'hostel';
      if (quote.hostelMode === 'custom' && quote.hostelCustom !== null) {
        const hostelInput = document.getElementById('budget-hostel-custom');
        if (hostelInput) hostelInput.value = String(quote.hostelCustom);
      }
    }
    if (quote.foodCustom !== null) {
      const foodSelect = document.getElementById('budget-food');
      const foodInput = document.getElementById('budget-food-custom');
      if (foodSelect) foodSelect.value = 'custom';
      if (foodInput) foodInput.value = String(quote.foodCustom);
    }
    if (quote.travel !== null) {
      const travelInput = document.getElementById('budget-travel');
      if (travelInput) travelInput.value = String(quote.travel);
    }
  }

  syncCustomFieldState();
  recalculate(list);
  window.addEventListener('rx:fxupdate', () => recalculate(list));
  await loadLiveRate();
}
