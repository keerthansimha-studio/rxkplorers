import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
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
 * Guided Driver.js tour, triggered from the hero's "Take the 30-second
 * guided tour" text button (rx:start-tour event). Renders no visible chrome
 * of its own except an off-screen status line. driver.js loads on demand and
 * coordinates with Lenis by scrolling through the Lenis instance before each
 * highlight.
 */
export default function ParentTour() {
  const { t } = useTranslation();
  const [status, setStatus] = useState('');
  const busyRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function startTour() {
      if (busyRef.current || cancelled) return;
      busyRef.current = true;
      setStatus(t('tour.loading'));
      try {
        const [{ driver }] = await Promise.all([
          import('driver.js'),
          import('driver.js/dist/driver.css')
        ]);
        const lenis = window.__rxLenis;
        const driverObj = driver({
          overlayColor: '#0B111E',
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
          onDestroyed: () => setStatus(t('tour.finished'))
        });
        driverObj.drive();
      } catch {
        setStatus(t('tour.error'));
      } finally {
        busyRef.current = false;
      }
    }

    window.addEventListener('rx:start-tour', startTour);
    return () => {
      cancelled = true;
      window.removeEventListener('rx:start-tour', startTour);
    };
  }, [t]);

  return (
    <p className="sr-only" role="status" aria-live="polite">{status}</p>
  );
}
