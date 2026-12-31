import { useJsonData } from '../../hooks/useJsonData.js';
import { useTranslation } from 'react-i18next';

const FALLBACK_ROADMAP = [
  { step: 1, id: 'neet', title: 'NEET qualification', summary: 'Qualify NEET-UG; it is mandatory for returning to practise in India.', documents: ['NEET-UG scorecard', '12th marksheet with PCB'] },
  { step: 2, id: 'university-selection', title: 'University selection', summary: 'Shortlist NMC-listed government universities and compare six-year budgets.', documents: ['NMC listing check', 'Fee sheet in writing', 'Budget plan'] },
  { step: 3, id: 'invitation', title: 'Invitation letter', summary: 'Receive the official admission letter and university invitation.', documents: ['Admission letter', 'Invitation letter'] },
  { step: 4, id: 'visa', title: 'Visa & apostille', summary: 'Apply for the student visa with apostilled documents and medical tests.', documents: ['Apostilled marksheets', 'Medical/HIV tests', 'Visa application'] },
  { step: 5, id: 'departure', title: 'Pre-departure & arrival', summary: 'Book flights, pack for the winter, and complete hostel registration on arrival.', documents: ['Original certificates', 'Visa + invitation', 'Winter clothing kit'] }
];

/**
 * Five-step admission timeline fed by public/data/roadmap.json, rendered as
 * a connected stepper (a continuous guide line through numbered stops) on
 * desktop and a vertical rail on mobile — not five identical boxed cards.
 */
export default function AdmissionRoadmap() {
  const { t } = useTranslation();
  const { data: steps } = useJsonData('./data/roadmap.json', FALLBACK_ROADMAP);

  return (
    <section id="roadmap" aria-labelledby="roadmap-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="rounded-xl border border-white/12 bg-night p-6 text-herotext">
        <p className="font-mono text-xs text-herotext-2">{t('roadmap.kicker')}</p>
        <h2 id="roadmap-title" className="mt-2 font-display text-[1.3rem] font-bold leading-snug text-herotext sm:text-3xl">
          {t('roadmap.title')}
        </h2>
      </div>

      <ol className="relative mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-3" data-testid="roadmap-stepper">
        {/* connecting rail: horizontal on desktop, vertical on mobile */}
        <div aria-hidden="true" className="absolute left-[13px] top-2 bottom-2 w-px bg-editorial lg:left-[10%] lg:right-[10%] lg:top-[13px] lg:bottom-auto lg:h-px lg:w-auto" />
        {steps.map((item) => (
          <li key={item.id} className="relative pl-12 lg:pl-0 lg:pt-12">
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 grid h-7 w-7 place-items-center rounded-full border border-editorial bg-night font-mono text-xs font-medium text-herotext lg:left-1/2 lg:-translate-x-1/2"
            >
              {item.step}
            </span>
            <h3 className="font-display text-base font-bold text-black">{item.title}</h3>
            <p className="mt-1 text-sm text-ink">{item.summary}</p>
            <ul className="mt-2 space-y-1 font-mono text-[11px] text-muted">
              {(item.documents || []).map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
