import { useMemo, useState } from 'react';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card.jsx';
import { useColleges } from '../../hooks/useColleges.js';
import { useFxRate } from '../../hooks/useFxRate.js';
import { formatInr } from '../../lib/collegeMath.js';
import { sanitizeText, clampAmount } from '../../lib/quote.js';

const PDF_TRAVEL_DEFAULT = 60000;
const BENCHMARK_LOW = 6000000;
const BENCHMARK_HIGH = 11000000;

const numberField =
  'min-h-[44px] w-full border border-editorial bg-white px-3 font-mono text-sm text-black';

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'student';
}

function textRow(doc, y, label, value) {
  doc.setTextColor(14, 14, 14);
  doc.text(label, 14, y);
  doc.text(value, 196, y, { align: 'right' });
}

/**
 * Personalized fee estimate PDF. jsPDF is imported dynamically on click so
 * it has zero impact on the initial bundle. Everything is generated locally
 * in the browser; no data leaves the device.
 */
export default function FeeEstimatePdf() {
  const { data: colleges } = useColleges();
  const fx = useFxRate();
  const [studentName, setStudentName] = useState('');
  const [collegeId, setCollegeId] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const college = colleges.find((item) => item.id === collegeId) || colleges[0];

  const totals = useMemo(() => {
    if (!college) return null;
    const rate = fx.rate;
    const tuitionAnnualInr = Math.round((Number(college.annualTuitionRub) || 0) * rate);
    const hostelAnnualInr = Math.round((Number(college.hostelRub) || 0) * rate);
    const foodAnnualInr = Math.round(Number(college.yearlyFoodInr) || 0);
    const travelAnnualInr = PDF_TRAVEL_DEFAULT;
    const total = (tuitionAnnualInr + hostelAnnualInr + foodAnnualInr + travelAnnualInr) * 6;
    return { rate, tuitionAnnualInr, hostelAnnualInr, foodAnnualInr, travelAnnualInr, total };
  }, [college, fx.rate]);

  async function handleGenerate() {
    if (!college || !totals) return;
    const name = sanitizeText(studentName, 80);
    if (!name) {
      setError('Enter the student name first (letters, spaces, and common punctuation, up to 80 characters).');
      setStatus('');
      return;
    }
    setError('');
    setBusy(true);
    setStatus('Building the PDF locally…');
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF({ unit: 'mm', format: 'a4' });

      doc.setFillColor(255, 212, 0);
      doc.rect(0, 0, 210, 26, 'F');
      doc.setTextColor(14, 14, 14);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.text('RxKplorers', 14, 12);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text('Fee Estimate  ·  [SAMPLE DATA]  ·  Generated locally in your browser', 14, 19);

      let y = 38;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('Personalized 6-Year Fee Estimate', 14, y);
      y += 9;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      textRow(doc, y, 'Prepared for', name); y += 7;
      textRow(doc, y, 'University', `${college.name}`); y += 7;
      textRow(doc, y, 'City', college.city); y += 7;
      textRow(doc, y, 'Medium', 'English'); y += 7;
      textRow(doc, y, 'FX rate badge', fx.line); y += 12;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Itemized estimate', 14, y);
      y += 4;
      doc.setDrawColor(14, 14, 14);
      doc.setLineWidth(0.4);
      doc.line(14, y, 196, y);
      y += 7;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      textRow(doc, y, 'Tuition (per year)', `${Math.round(Number(college.annualTuitionRub) || 0).toLocaleString('en-IN')} RUB = ${formatInr(totals.tuitionAnnualInr)}`); y += 7;
      textRow(doc, y, 'Hostel (per year)', `${Math.round(Number(college.hostelRub) || 0).toLocaleString('en-IN')} RUB = ${formatInr(totals.hostelAnnualInr)}`); y += 7;
      textRow(doc, y, 'Food (per year)', formatInr(totals.foodAnnualInr)); y += 7;
      textRow(doc, y, 'Visa + flights allowance (per year)', formatInr(totals.travelAnnualInr)); y += 9;

      doc.line(14, y, 196, y);
      y += 8;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      textRow(doc, y, 'Six-year total', formatInr(totals.total));
      y += 12;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      textRow(doc, y, 'India private range, 6 years [ESTIMATED BENCHMARK]', `${formatInr(BENCHMARK_LOW)} to ${formatInr(BENCHMARK_HIGH)}`);
      y += 14;

      doc.setFontSize(9);
      doc.setTextColor(74, 71, 63);
      const disclaimer = [
        'Disclaimer: all figures are [SAMPLE DATA] converted at the rate shown above.',
        'Verify current cycle deadlines and fees on the official university and consulate pages before any payment.',
        'This PDF was generated on your device. No names or inputs were sent to any server.'
      ];
      for (const line of disclaimer) {
        doc.text(line, 14, y);
        y += 6;
      }

      doc.save(`rxkplorers-fee-estimate-${slugify(name)}.pdf`);
      setStatus(`Saved rxkplorers-fee-estimate-${slugify(name)}.pdf`);
    } catch {
      setStatus('');
      setError('The PDF could not be generated in this browser. The quote link and table above still work.');
    } finally {
      setBusy(false);
    }
  }

  if (!college) return null;

  return (
    <section id="pdf" aria-labelledby="pdf-title" className="mx-auto max-w-6xl px-5 py-10">
      <div className="border border-editorial bg-black p-6 text-cream">
        <p className="font-mono text-xs tracking-widest">03 / PARENT FEE ESTIMATE PDF</p>
        <h2 id="pdf-title" className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
          Take a personalized estimate home
        </h2>
        <p className="mt-2 max-w-2xl font-body font-light text-cream">
          Generated entirely on your device with the same FX badge as the calculator. Nothing is uploaded.
        </p>
      </div>
      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Build the PDF</CardTitle>
          <Badge variant="ink">{fx.line}</Badge>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 font-mono text-xs text-ink">
            STUDENT NAME (MAX 80 CHARACTERS)
            <input
              type="text"
              maxLength={80}
              value={studentName}
              onChange={(event) => setStudentName(sanitizeText(event.target.value, 80))}
              placeholder="e.g. Aarav Sharma"
              className={numberField}
            />
          </label>
          <label className="grid gap-1 font-mono text-xs text-ink">
            UNIVERSITY [SAMPLE DATA]
            <select
              value={collegeId || college.id}
              onChange={(event) => setCollegeId(event.target.value)}
              className={numberField}
            >
              {colleges.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}, {item.city}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button onClick={handleGenerate} disabled={busy}>
              {busy ? 'Generating…' : 'Download personalized fee estimate PDF'}
            </Button>
            <span className="font-mono text-xs text-ink">
              includes {formatInr(PDF_TRAVEL_DEFAULT)}/yr visa + flight allowance [SAMPLE DATA]
            </span>
          </div>
          <p className="font-mono text-xs text-ink sm:col-span-2" role="status" aria-live="polite">
            {error || status}
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
