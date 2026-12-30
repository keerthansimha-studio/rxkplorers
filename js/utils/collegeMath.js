/** Shared six-year estimate math for Sprint 2 (static cached rate; live FX arrives in Sprint 3). */
export const CACHED_RUB_INR_RATE = 1.05;

export function sixYearEstimate(college, rate = CACHED_RUB_INR_RATE) {
  const tuition = Number(college?.annualTuitionRub) || 0;
  const hostel = Number(college?.hostelRub) || 0;
  const food = Number(college?.yearlyFoodInr) || 0;
  return Math.round(6 * ((tuition + hostel) * rate + food));
}

export function formatInr(value) {
  const number = Number(value);
  return `₹${Math.round(Number.isFinite(number) ? number : 0).toLocaleString('en-IN')}`;
}
