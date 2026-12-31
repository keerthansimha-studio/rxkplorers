import { useJsonData } from '../../hooks/useJsonData.js';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { useTranslation } from 'react-i18next';

const FALLBACK_ROADMAP = [
  { step: 1, id: 'application', title: 'Application', summary: 'Submit application documents.', documents: ['Passport copy', '12th marksheet', 'NEET scorecard'] },
  { step: 2, id: 'invitation', title: 'University Invitation', summary: 'Check the official invitation letter.', documents: ['Invitation letter', 'Fee sheet'] },
  { step: 3, id: 'visa', title: 'Visa', summary: 'Apply for the student visa.', documents: ['Visa application', 'Proof of funds'] },
  { step: 4, id: 'departure', title: 'Departure', summary: 'Travel with original documents.', documents: ['Original certificates', 'Visa'] },
  { step: 5, id: 'registration', title: 'Hostel & Registration', summary: 'Complete enrolment and hostel allotment.', documents: ['Hostel slip', 'Fee receipts'] }
];

/** Five-step admission timeline fed by public/data/roadmap.json. */
export default function AdmissionRoadmap() {
  const { t } = useTranslation();
  const { data: steps } = useJsonData('./data/roadmap.json', FALLBACK_ROADMAP);

  return (
    <section id="roadmap" aria-labelledby="roadmap-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs tracking-widest">{t('roadmap.kicker')}</p>
        <h2 id="roadmap-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          {t('roadmap.title')}
        </h2>
      </div>
      <ol className="mt-4 grid gap-3 lg:grid-cols-5">
        {steps.map((item) => (
          <li key={item.id}>
            <Card className="h-full">
              <CardHeader>
                <span className="font-mono text-sm font-medium text-ink">{String(item.step).padStart(2, '0')}</span>
                <CardTitle className="text-lg">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm font-light">
                <p>{item.summary}</p>
                <ul className="mt-3 space-y-1 font-mono text-[11px] text-ink">
                  {(item.documents || []).map((doc) => (
                    <li key={doc}>{doc}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}
