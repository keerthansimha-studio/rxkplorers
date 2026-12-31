import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Guided tour bridge: listens for `rx:start-tour` (S1 hero link) and loads
 * driver.js in a lazy chunk only when the tour is actually requested. Steps
 * spotlight the four interactive islands; popover styling is overridden to
 * the Loopsii paper system via .loopsii-tour rules in patterns.css.
 */
export default function PlannerTour() {
  const { t } = useTranslation();
  const [runner, setRunner] = useState(null);
  const runningRef = useRef(false);

  useEffect(() => {
    async function startTour() {
      if (runningRef.current) return;
      runningRef.current = true;
      try {
        const [{ driver: Driver }] = await Promise.all([
          import('driver.js'),
          import('./tour.css.js')
        ]);
        const steps = t('islands.tour.steps', { returnObjects: true });
        const stepList = Array.isArray(steps) ? steps : [];
        if (!stepList.length || typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          // Reduced motion or no copy: jump straight to the first island.
          // scroll-behavior:auto still defers to the stylesheet's smooth rule,
          // so force instant scrolling explicitly.
          const root = document.documentElement;
          const prev = root.style.scrollBehavior;
          root.style.scrollBehavior = 'instant';
          document.getElementById('costs')?.scrollIntoView({ behavior: 'auto', block: 'start' });
          root.style.scrollBehavior = prev;
          return;
        }
        const anchors = ['#costs', '#compare', '#cities', '#eligibility'];
        // The page stylesheet sets html { scroll-behavior: smooth }, which also
        // upgrades scrollIntoView({behavior:'auto'}) to an animated scroll. The
        // tour jumps must be instant so each step's reposition lands inside the
        // user's click (no animated popover chase, no layout-shift tail).
        const html = document.documentElement;
        const prevScrollBehavior = html.style.scrollBehavior;
        html.style.scrollBehavior = 'auto';
        const restoreScroll = () => {
          html.style.scrollBehavior = prevScrollBehavior;
        };
        const driverObj = Driver({
          showProgress: true,
          allowClose: true,
          smoothScroll: false,
          onDestroyed: restoreScroll,
          overlayColor: 'rgba(28, 28, 26, 0.6)',
          stagePadding: 12,
          nextBtnText: t('islands.tour.next', ''),
          prevBtnText: t('islands.tour.prev', ''),
          doneBtnText: t('islands.tour.done', ''),
          steps: stepList.map((step, i) => ({
            element: anchors[i] ? document.querySelector(anchors[i]) : undefined,
            popover: { title: step.title, description: step.body }
          })).filter((step) => step.element)
            .map((step) => ({ ...step, popover: { ...step.popover, className: 'loopsii-tour' } }))
        });
        driverObj.drive(0);
      } finally {
        runningRef.current = false;
      }
    }
    window.addEventListener('rx:start-tour', startTour);
    return () => window.removeEventListener('rx:start-tour', startTour);
  }, [t]);

  return null;
}
