import { Suspense, lazy, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReveal } from '../../hooks/useReveal.js';
import { Badge } from '../ui/Badge.jsx';

gsap.registerPlugin(ScrollTrigger);

const HeroCanvas = lazy(() => import('../three/HeroCanvas.jsx'));

/**
 * Hero shell: lazy Three.js canvas, GSAP ScrollTrigger-driven morph progress
 * (bridged into the scene), Lenis-synced scrolling, and editorial reveals.
 */
export default function HeroSection({ activeCityId, onSelectCity }) {
  const stageRef = useRef(null);
  const revealRef = useReveal({ y: 24, stagger: 0.1 });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const trigger = ScrollTrigger.create({
      trigger: stage,
      start: 'top top',
      end: '+=160%',
      scrub: true,
      onUpdate: (self) => {
        window.__rxHeroScene?.setProgress(self.progress);
      }
    });
    return () => trigger.kill();
  }, []);

  return (
    <section ref={stageRef} id="route" aria-label="Flight route hero" className="relative border-b border-editorial bg-black">
      <div className="relative mx-auto h-[78vh] min-h-[520px] max-w-6xl">
        <Suspense
          fallback={
            <div className="absolute inset-0 grid place-items-center">
              <p className="font-mono text-sm text-cream">Loading the 3D route…</p>
            </div>
          }
        >
          <HeroCanvas activeCityId={activeCityId} onSelectCity={onSelectCity} />
        </Suspense>

        <div ref={revealRef} className="pointer-events-none relative z-10 flex h-full flex-col justify-end p-6 sm:p-10">
          <div data-reveal className="pointer-events-auto max-w-xl border border-editorial bg-white/95 p-6">
            <Badge variant="ink">NEW DELHI → RUSSIA</Badge>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight text-black sm:text-4xl">
              MBBS Russia. Decided.
            </h1>
            <p className="mt-2 font-body text-sm font-light text-ink">
              Scroll to morph the helix into Earth, then tap a yellow city marker for live weather and
              sample university data. Everything stays in one honest layout.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
