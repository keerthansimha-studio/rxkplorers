/** Shared client state backed by sessionStorage for Sprint 4 handoff. */

const PREFIX = 'rxkplorers:';

export const sharedState = {
  budgetSummary: '',
  eligibilitySummary: '',
  targetCollegeId: '',
  rate: null,
  rateLive: false
};

export function setSharedValue(key, value) {
  const cleanKey = String(key).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  if (!cleanKey) return '';
  const text = value === null || value === undefined ? '' : String(value);
  sharedState[cleanKey] = text;
  try {
    window.sessionStorage.setItem(PREFIX + cleanKey, text);
  } catch {
    // Private browsing or storage quota; in-memory state still works.
  }
  return text;
}

export function getSharedValue(key, fallback = '') {
  const cleanKey = String(key).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  if (!cleanKey) return fallback;
  if (sharedState[cleanKey] !== undefined && sharedState[cleanKey] !== '') {
    return sharedState[cleanKey];
  }
  try {
    return window.sessionStorage.getItem(PREFIX + cleanKey) || fallback;
  } catch {
    return fallback;
  }
}

export function dispatchSharedEvent(name, detail) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}
