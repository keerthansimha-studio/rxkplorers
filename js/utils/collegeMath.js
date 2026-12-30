/** Shared six-year estimate math. Active FX rate syncs with budgetCalc.js when a live rate loads. */
export const CACHED_RUB_INR_RATE = 1.05;

let activeRate = CACHED_RUB_INR_RATE;
let rateIsLive = false;

export function setActiveRubInrRate(rate, live = true) {
  const value = Number(rate);
  if (!Number.isFinite(value) || value <= 0 || value > 100) return false;
  activeRate = value;
  rateIsLive = Boolean(live);
  return true;
}

export function getActiveRubInrRate() {
  return activeRate;
}

export function isRateLive() {
  return rateIsLive;
}

export function rateBadgeText() {
  return rateIsLive ? 'LIVE' : 'CACHED ESTIMATE';
}

export function rateLineText() {
  return `1 RUB = ${activeRate.toFixed(2)} INR (${rateBadgeText()})`;
}

export function sixYearEstimate(college, rate = activeRate) {
  const tuition = Number(college?.annualTuitionRub) || 0;
  const hostel = Number(college?.hostelRub) || 0;
  const food = Number(college?.yearlyFoodInr) || 0;
  return Math.round(6 * ((tuition + hostel) * rate + food));
}

export function formatInr(value) {
  const number = Number(value);
  return `₹${Math.round(Number.isFinite(number) ? number : 0).toLocaleString('en-IN')}`;
}
