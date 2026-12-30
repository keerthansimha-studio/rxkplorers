import { createElement, clearNode } from '../utils/sanitize.js';

const STORAGE_KEY = 'rxkplorers:readiness';

const ITEMS = Object.freeze([
  {
    id: 'passport',
    label: 'Valid Passport',
    guidance: 'Passport validity should cover the full course period; renew early if validity is short.'
  },
  {
    id: 'marksheets',
    label: '10th/12th Marksheets & PCB %',
    guidance: 'Keep originals and two printed sets. The NMC baseline expects 50% PCB aggregate, 40% for reserved categories.'
  },
  {
    id: 'neet',
    label: 'NEET Status',
    guidance: 'NEET-UG qualification is the NMC baseline for Indian students who plan to practice in India.'
  },
  {
    id: 'apostille',
    label: 'MEA Apostille Prep',
    guidance: 'Attest documents at the state level first, then apostille through the MEA chain; keep two sets.'
  },
  {
    id: 'medical',
    label: 'Medical/HIV Test Prep',
    guidance: 'Universities and the visa file commonly request recent medical and HIV test reports from approved clinics.'
  },
  {
    id: 'budget',
    label: '6-Year Budget Plan',
    guidance: 'Run the budget calculator above and keep the printed fee sheet with your file.'
  }
]);

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Array(ITEMS.length).fill(false);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== ITEMS.length || parsed.some((v) => typeof v !== 'boolean')) {
      return new Array(ITEMS.length).fill(false);
    }
    return parsed;
  } catch {
    return new Array(ITEMS.length).fill(false);
  }
}

function saveState(flags) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(flags));
  } catch {
    // Private browsing or quota errors keep the in-memory state only.
  }
}

function renderProgress(container, flags) {
  if (!container) return;
  const done = flags.filter(Boolean).length;
  const percent = Math.round((done / ITEMS.length) * 100);
  clearNode(container);
  container.append(
    createElement('p', {
      className: 'readiness-count mono',
      text: `${done} OF ${ITEMS.length} READY (${percent}%)`
    })
  );
  const bar = createElement('div', { className: 'readiness-bar' });
  const fill = createElement('div', { className: 'readiness-bar-fill' });
  fill.style.width = `${percent}%`;
  bar.append(fill);
  container.append(bar);
}

function renderList(container, flags, onToggle) {
  if (!container) return;
  clearNode(container);
  ITEMS.forEach((item, index) => {
    const box = createElement('input', { attrs: { type: 'checkbox' } });
    box.checked = flags[index];
    box.addEventListener('change', () => {
      flags[index] = box.checked;
      saveState(flags);
      renderProgress(document.getElementById('readiness-progress'), flags);
    });
    const label = createElement('label', { className: 'readiness-row' }, [
      box,
      createElement('span', { className: 'readiness-name', text: item.label })
    ]);
    container.append(createElement('li', { className: 'readiness-item' }, [
      label,
      createElement('p', { className: 'readiness-guidance', text: item.guidance })
    ]));
  });
}

export function initReadiness() {
  const list = document.getElementById('readiness-list');
  if (!list) return;
  const flags = loadState();
  renderProgress(document.getElementById('readiness-progress'), flags);
  renderList(list, flags);
}
