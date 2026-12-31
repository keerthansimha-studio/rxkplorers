import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Editorial scroll reveal driven by GSAP ScrollTrigger inside gsap.context()
 * so every animation and trigger is killed cleanly on unmount.
 * Skipped entirely under prefers-reduced-motion (content renders visible).
 */
export function useReveal(options = {}) {
  const ref = useRef(null);
  const { y = 28, duration = 0.7, stagger = 0.08 } = options;

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const targets = element.querySelectorAll('[data-reveal]');
    if (!targets.length) return undefined;

    const context = gsap.context(() => {
      gsap.from(targets, {
        y,
        autoAlpha: 0,
        duration,
        ease: 'power2.out',
        stagger,
        scrollTrigger: {
          trigger: element,
          start: 'top 78%',
          once: true
        }
      });
    }, element);

    return () => context.revert();
  }, [y, duration, stagger]);

  return ref;
}
