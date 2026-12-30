import { createElement, clearNode } from '../utils/sanitize.js';

const SCAM_URL = './data/scamTraps.json';
const ROADMAP_URL = './data/roadmap.json';
const FETCH_TIMEOUT_MS = 5000;

export const FALLBACK_SCAMS = [
  {
    id: 'bilingual-medium', title: 'Bilingual and 3+3 medium promises', category: 'MEDIUM TRAP',
    warning: 'Ask for the medium of instruction for every year in writing before paying.',
    checks: ['Official medium-of-instruction letter', 'Language used in clinical wards and exams']
  },
  {
    id: 'scholarship-claims', title: 'Fake full government scholarship claims', category: 'SCHOLARSHIP TRAP',
    warning: 'Verify scholarship offers against the university or government domain before transferring money.',
    checks: ['Official scholarship notice', 'Receipts in the university name']
  },
  {
    id: 'hostel-hike', title: 'Second-year hostel fee hikes', category: 'FEE TRAP',
    warning: 'Request the published hostel tariff for all six years.',
    checks: ['Year-wise hostel fee sheet', 'Written tariff rules']
  }
];

const FALLBACK_ROADMAP = [
  { step: 1, id: 'application', title: 'Application', summary: 'Submit application documents.', documents: ['Passport copy', '12th marksheet', 'NEET scorecard'] },
  { step: 2, id: 'invitation', title: 'University Invitation', summary: 'Check the official invitation letter.', documents: ['Invitation letter', 'Fee sheet'] },
  { step: 3, id: 'visa', title: 'Visa', summary: 'Apply for the student visa.', documents: ['Visa application', 'Proof of funds'] },
  { step: 4, id: 'departure', title: 'Departure', summary: 'Travel with original documents.', documents: ['Original certificates', 'Visa'] },
  { step: 5, id: 'registration', title: 'Hostel & Registration', summary: 'Complete enrolment and hostel allotment.', documents: ['Hostel slip', 'Fee receipts'] }
];

export async function fetchJson(url, fallback) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return Array.isArray(data) && data.length ? data : fallback;
  } catch {
    return fallback;
  } finally {
    window.clearTimeout(timer);
  }
}

function renderScams(items) {
  const container = document.getElementById('scam-list');
  if (!container) return;
  clearNode(container);
  for (const item of items) {
    const checks = createElement('ul', { className: 'scam-checks' });
    if (Array.isArray(item.checks)) {
      for (const check of item.checks) checks.append(createElement('li', { text: check }));
    }
    container.append(createElement('article', { className: 'scam-card panel panel-white' }, [
      createElement('span', { className: 'sample-badge mono', text: item.category || 'WARNING' }),
      createElement('h3', { className: 'scam-title', text: item.title }),
      createElement('p', { className: 'scam-warning', text: item.warning }),
      createElement('p', { className: 'filter-label mono', text: 'WHAT TO CHECK' }),
      checks
    ]));
  }
}

function renderRoadmap(steps) {
  const container = document.getElementById('roadmap-list');
  if (!container) return;
  clearNode(container);
  for (const item of steps) {
    const docs = createElement('ul', { className: 'roadmap-docs mono' });
    if (Array.isArray(item.documents)) {
      for (const doc of item.documents) docs.append(createElement('li', { text: doc }));
    }
    container.append(createElement('li', { className: 'roadmap-step panel panel-cream' }, [
      createElement('span', { className: 'step-number mono', text: String(item.step).padStart(2, '0') }),
      createElement('h4', { className: 'roadmap-title', text: item.title }),
      createElement('p', { className: 'roadmap-summary', text: item.summary }),
      docs
    ]));
  }
}

export async function initTrust() {
  const [scams, roadmap] = await Promise.all([
    fetchJson(SCAM_URL, FALLBACK_SCAMS),
    fetchJson(ROADMAP_URL, FALLBACK_ROADMAP)
  ]);
  renderScams(scams);
  renderRoadmap(roadmap);
}
