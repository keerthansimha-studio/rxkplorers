import { useJsonData } from './useJsonData.js';

const FALLBACK_COLLEGES = [
  {
    id: 'sechenov-moscow', dataLabel: '[SAMPLE DATA]', name: 'Sechenov University', city: 'Moscow',
    annualTuitionRub: 340000, hostelRub: 72000, yearlyFoodInr: 95000, avgWinterC: -6, medium: 'English',
    nmcStatus: 'NMC listed; verify current cycle'
  },
  {
    id: 'kfu-kazan', dataLabel: '[SAMPLE DATA]', name: 'Kazan Federal University', city: 'Kazan',
    annualTuitionRub: 265000, hostelRub: 60000, yearlyFoodInr: 85000, avgWinterC: -9, medium: 'English',
    nmcStatus: 'NMC listed; verify current cycle'
  },
  {
    id: 'vsmu-volgograd', dataLabel: '[SAMPLE DATA]', name: 'Volgograd State Medical University', city: 'Volgograd',
    annualTuitionRub: 235000, hostelRub: 54000, yearlyFoodInr: 80000, avgWinterC: -7, medium: 'English',
    nmcStatus: 'NMC listed; verify current cycle'
  },
  {
    id: 'spbsmu-st-petersburg', dataLabel: '[SAMPLE DATA]', name: 'First Saint Petersburg State Medical University', city: 'Saint Petersburg',
    annualTuitionRub: 320000, hostelRub: 68000, yearlyFoodInr: 92000, avgWinterC: -7, medium: 'English',
    nmcStatus: 'NMC listed; verify current cycle'
  },
  {
    id: 'yoshkar-ola-mari', dataLabel: '[SAMPLE DATA]', name: 'Mari State University', city: 'Yoshkar-Ola',
    annualTuitionRub: 250000, hostelRub: 58000, yearlyFoodInr: 82000, avgWinterC: -11, medium: 'English',
    nmcStatus: 'NMC listed; verify current cycle'
  }
];

let cached = null;

/** Shared colleges.json loader (5s abort, offline fallback, single fetch). */
export function useColleges() {
  const result = useJsonData('./data/colleges.json', FALLBACK_COLLEGES);
  if (result.source === 'live') cached = result.data;
  return result.data?.length ? result : { data: cached || FALLBACK_COLLEGES, source: result.source };
}
