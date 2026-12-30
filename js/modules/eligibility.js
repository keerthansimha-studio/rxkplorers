import { createElement, clearNode } from '../utils/sanitize.js';
import { formatInr, rateLineText, sixYearEstimate } from '../utils/collegeMath.js';
import { setSharedValue, dispatchSharedEvent } from '../utils/state.js';
import { fetchColleges, FALLBACK_COLLEGES } from './colleges.js';

const NMC_GUIDANCE = 'For Indian students planning to practice in India, NMC requires NEET-UG qualification and 50% aggregate in Physics, Chemistry, and Biology for the general category, with 40% for reserved categories. Check the current NMC notice before applying.';

const NEET_LABELS = {
  qualified: 'Qualified',
  appearing: 'Appearing',
  'not-appeared': 'Not Appeared'
};

const PASSPORT_LABELS = {
  valid: 'Valid passport',
  applying: 'Applying',
  none: 'Not yet applied'
};

let lastInputs = null;

function verdicts(inputs) {
  const pcb = Number(inputs.pcb);
  const pcbGeneral = pcb >= 50;
  const pcbReserved = pcb >= 40;
  const neetQualified = inputs.neet === 'qualified';
  const neetPending = inputs.neet === 'appearing';
  const passportReady = inputs.passport === 'valid';
  return { pcb, pcbGeneral, pcbReserved, neetQualified, neetPending, passportReady };
}

function pcbText(v) {
  if (v.pcbGeneral) return 'Meets the general-category PCB threshold (50%).';
  if (v.pcbReserved) return 'Meets the reserved-category PCB threshold (40%). The general-category threshold is 50%.';
  return 'Below the 50% general and 40% reserved PCB thresholds.';
}

function neetText(v) {
  if (v.neetQualified) return 'Meets the NEET-UG requirement for Indian students returning to practice in India.';
  if (v.neetPending) return 'NEET result is pending. Qualification is needed before admission under the NMC baseline.';
  return 'Does not meet the NEET-UG baseline for returning to practice in India.';
}

function passportText(v) {
  return v.passportReady
    ? 'Passport is ready for the application and visa stage.'
    : 'Arrange a passport before submitting the university application.';
}

function renderResult(inputs, colleges) {
  const output = document.getElementById('eligibility-output');
  if (!output) return null;
  clearNode(output);

  const v = verdicts(inputs);
  const target = Math.max(0, Number(inputs.budget) || 0);
  const matches = colleges
    .map((college) => ({ college, estimate: sixYearEstimate(college) }))
    .filter((item) => item.estimate <= target)
    .sort((a, b) => a.estimate - b.estimate);

  const steps = createElement('ol', { className: 'elig-steps' });
  const stepData = [
    ['01 / 12TH PCB', `${inputs.pcb}%`, pcbText(v)],
    ['02 / NEET STATUS', NEET_LABELS[inputs.neet] || 'Unknown', neetText(v)],
    ['03 / PASSPORT', PASSPORT_LABELS[inputs.passport] || 'Unknown', passportText(v)],
    ['04 / TARGET BUDGET', formatInr(target), `${matches.length} of ${colleges.length} [SAMPLE DATA] universities fit this budget at ${rateLineText()}.`]
  ];
  for (const [label, value, guidance] of stepData) {
    steps.append(createElement('li', { className: 'elig-step' }, [
      createElement('span', { className: 'filter-label mono', text: label }),
      createElement('p', { className: 'elig-step-value mono', text: value }),
      createElement('p', { className: 'elig-step-text', text: guidance })
    ]));
  }

  const collegeList = createElement('ul', { className: 'elig-matches' });
  if (matches.length === 0) {
    collegeList.append(createElement('li', {
      text: 'No sample university fits this target budget at the current rate. Raise the budget or inspect the full explorer.'
    }));
  } else {
    for (const { college, estimate } of matches) {
      collegeList.append(createElement('li', { className: 'elig-match' }, [
        createElement('span', { className: 'sample-badge mono', text: '[SAMPLE DATA]' }),
        createElement('span', { className: 'elig-match-name', text: `${college.name}, ${college.city}` }),
        createElement('span', { className: 'elig-match-cost mono', text: `${formatInr(estimate)} / 6 yrs` }),
        createElement('span', { className: 'elig-match-meta', text: `${college.medium} · ${college.nmcStatus}` })
      ]));
    }
  }

  const summary = [
    `NMC eligibility check: PCB ${inputs.pcb}%, NEET ${NEET_LABELS[inputs.neet] || 'Unknown'}, passport ${PASSPORT_LABELS[inputs.passport] || 'Unknown'}, target ${formatInr(target)}.`,
    pcbText(v),
    neetText(v),
    passportText(v),
    `${matches.length} [SAMPLE DATA] universities within budget at ${rateLineText()}.`
  ].join(' ');

  output.append(
    createElement('div', { className: 'panel panel-white elig-result' }, [
      createElement('p', { className: 'section-index mono', text: 'RESULT / NMC BASELINE' }),
      createElement('p', { className: 'elig-guidance', text: NMC_GUIDANCE }),
      steps,
      createElement('h3', { className: 'subheadline', text: 'Matching universities' }),
      collegeList,
      createElement('p', {
        className: 'elig-note mono',
        text: 'Counseling booking and WhatsApp handoff connect in Sprint 4. No phone number is collected on this step.'
      })
    ])
  );
  return summary;
}

function readInputs() {
  return {
    pcb: document.getElementById('elig-pcb')?.value || '',
    neet: document.getElementById('elig-neet')?.value || 'qualified',
    passport: document.getElementById('elig-passport')?.value || 'valid',
    budget: document.getElementById('elig-budget')?.value || ''
  };
}

export function initEligibility(colleges) {
  const form = document.getElementById('eligibility-form');
  if (!form) return;
  const list = colleges || FALLBACK_COLLEGES;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const inputs = readInputs();
    const pcb = Number(inputs.pcb);
    const budget = Number(inputs.budget);
    if (!inputs.pcb || !Number.isFinite(pcb) || pcb < 0 || pcb > 100) {
      const output = document.getElementById('eligibility-output');
      clearNode(output);
      output?.append(createElement('p', {
        className: 'panel panel-white elig-error',
        text: 'Enter a 12th PCB percentage between 0 and 100.'
      }));
      return;
    }
    if (!inputs.budget || !Number.isFinite(budget) || budget < 0) {
      const output = document.getElementById('eligibility-output');
      clearNode(output);
      output?.append(createElement('p', {
        className: 'panel panel-white elig-error',
        text: 'Enter a target six-year budget in INR.'
      }));
      return;
    }

    lastInputs = inputs;
    const v = verdicts(inputs);
    const matches = list.filter((college) => sixYearEstimate(college) <= budget);
    const summary = renderResult(inputs, list);
    if (summary) {
      setSharedValue('eligibilitySummary', summary);
      dispatchSharedEvent('rx:eligibilityupdate', {
        summary,
        pcb,
        neet: inputs.neet,
        passport: inputs.passport,
        budget,
        pcbMeetsGeneral: v.pcbGeneral,
        pcbMeetsReserved: v.pcbReserved,
        neetQualified: v.neetQualified,
        passportReady: v.passportReady,
        matches: matches.map((college) => college.id)
      });
    }
  });

  window.addEventListener('rx:fxupdate', () => {
    if (lastInputs) renderResult(lastInputs, list);
  });
}
