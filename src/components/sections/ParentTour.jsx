import { useState } from 'react';
import { Compass } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import '../../styles/driver-overrides.css';

const TOUR_STEPS = [
  {
    element: '#nav-search',
    popover: {
      title: 'Step 1: Search and map cities',
      description: 'Open "Search Universities" (or press Ctrl+K) to find any sample university instantly, then scroll to the Russia map for live weather, flight times, and heating facts.',
      side: 'bottom',
      align: 'end'
    }
  },
  {
    element: '#budget',
    popover: {
      title: 'Step 2: Compare costs and download the PDF',
      description: 'Set the university, housing, food, and visa allowance. Check the LIVE or CACHED ESTIMATE FX badge, compare the India private benchmark, then download a personalized fee estimate PDF.',
      side: 'top',
      align: 'start'
    }
  },
  {
    element: '#eligibility',
    popover: {
      title: 'Step 3: Check eligibility and get the checklist',
      description: 'Run the four NMC baseline checks and download the parent checklist PDF. One-on-one guidance booking arrives in a later update; everything here works without sharing your phone number.',
      side: 'top',
      align: 'start'
    }
  }
];

/**
 * Three-step guided tour for parents. driver.js loads on demand, and the
 * tour coordinates with Lenis by scrolling through the Lenis instance
 * (exposed by useLenis) before each highlight.
 */
export default function ParentTour() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function startTour() {
    setBusy(true);
    try {
      const [{ driver }] = await Promise.all([
        import('driver.js'),
        import('driver.js/dist/driver.css')
      ]);
      const lenis = window.__rxLenis;
      const driverObj = driver({
        overlayColor: '#0E0E0E',
        showProgress: true,
        allowKeyboardControl: true,
        steps: TOUR_STEPS,
        onHighlightStarted: (element) => {
          if (!element) return;
          if (lenis && typeof lenis.scrollTo === 'function') {
            lenis.scrollTo(element, { offset: -90, duration: 0.6 });
          } else {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        },
        onDestroyed: () => setStatus('Tour finished. Every tool stays available in the sections above.')
      });
      driverObj.drive();
    } catch {
      setStatus('The guided tour could not load in this browser. The sections themselves all work.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="tour-title" className="mx-auto max-w-6xl px-5 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-editorial bg-cream p-5">
        <div>
          <h2 id="tour-title" className="font-display text-lg font-bold">New to the site? Take the 3-step tour</h2>
          <p className="mt-1 font-body text-sm font-light text-ink">
            Search and map cities, compare six-year costs, then check eligibility. About one minute.
          </p>
        </div>
        <Button onClick={startTour} disabled={busy}>
          <Compass className="h-4 w-4" aria-hidden="true" />
          {busy ? 'Loading tour…' : 'How to use this site'}
        </Button>
      </div>
      <p className="mt-2 font-mono text-xs text-ink" role="status" aria-live="polite">{status}</p>
    </section>
  );
}
