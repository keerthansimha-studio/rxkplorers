import { useEffect, useRef, useState } from 'react';

/**
 * IntersectionObserver reveal hook (Phase 1 motion: M3, M9). Returns a ref
 * plus whether the element has entered the viewport (fires once). Pairs
 * with CSS transition classes; under prefers-reduced-motion callers render
 * the visible state immediately.
 */
export function useInView(options = {}) {
  const { threshold = 0.2, rootMargin = '0px 0px -10% 0px' } = options;
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return [ref, inView];
}

/**
 * True when the user prefers reduced motion (live-synced).
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    if (query.addEventListener) {
      query.addEventListener('change', sync);
      return () => query.removeEventListener('change', sync);
    }
    query.addListener(sync);
    return () => query.removeListener(sync);
  }, []);

  return reduced;
}

/**
 * rAF-throttled scroll progress for one element (Phase 1 motion: M2
 * dispersion). Progress runs 0 -> 1 as the element's top travels from the
 * viewport top to 90% of the element height having scrolled past. Uses
 * getBoundingClientRect per animation frame only while scrolling (never
 * width/height/top/left mutations by callers).
 */
export function useScrollProgress(ref, { disabled = false } = {}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (disabled) {
      setProgress(0);
      return undefined;
    }
    let rafId = 0;
    let ticking = false;

    function measure() {
      ticking = false;
      const element = ref.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const denominator = Math.max(1, rect.height * 0.9);
      const value = Math.min(1, Math.max(0, -rect.top / denominator));
      setProgress((prev) => (Math.abs(prev - value) > 0.004 ? value : prev));
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      rafId = window.requestAnimationFrame(measure);
    }

    // First measurement lands after layout has settled (one frame), so the
    // initial progress value is not lost when the effect re-runs.
    rafId = window.requestAnimationFrame(measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref, disabled]);

  return progress;
}
