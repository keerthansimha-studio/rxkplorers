import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Initialize Lenis smooth scrolling and bridge it to GSAP ScrollTrigger.
 * Disabled entirely under prefers-reduced-motion (native scrolling stays).
 * Elements with data-lenis-prevent keep native scrolling inside modals and
 * drawers, so Radix overlays never lose wheel control.
 */
export function useLenis() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      // Keep modals, drawers, and dropdowns scrolling natively.
      prevent: (node) => node.hasAttribute?.('data-lenis-prevent')
    });

    window.__rxLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      if (window.__rxLenis === lenis) delete window.__rxLenis;
    };
  }, []);
}
