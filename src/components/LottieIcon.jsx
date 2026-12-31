import { useEffect, useRef, useState } from 'react';
import { LottieLight as Lottie } from 'lottie-react';
import pulse from '../assets/lottie/medical-pulse.json';
import shield from '../assets/lottie/verified-shield.json';

const LIBRARY = {
  'medical-pulse': pulse,
  'verified-shield': shield
};

const NAMES = {
  'medical-pulse': 'medical pulse',
  'verified-shield': 'verified shield'
};

/**
 * Local, palette-locked vector animations (no external Lottie URLs).
 * WCAG 2.2.2: auto-playing loops expose a pause control; under
 * prefers-reduced-motion the animation renders as a static first frame.
 */
export default function LottieIcon({ name, size = 40, className = '' }) {
  const data = LIBRARY[name];
  const lottieRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  if (!data) return null;

  const label = NAMES[name] || name;

  function toggle() {
    const instance = lottieRef.current;
    if (!instance) return;
    if (playing) {
      instance.pause();
      setPlaying(false);
    } else {
      instance.play();
      setPlaying(true);
    }
  }

  return (
    <span className={`relative inline-flex ${className}`} aria-hidden="true">
      <Lottie
        key={reduced ? 'static' : 'animated'}
        src={data}
        lottieRef={lottieRef}
        style={{ width: size, height: size }}
        autoplay={!reduced}
        loop={!reduced}
      />
      {!reduced ? (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? `Pause the ${label} animation` : `Play the ${label} animation`}
          className="absolute -right-1.5 -bottom-1.5 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-white/75 text-black shadow-none backdrop-blur-sm transition-colors duration-150 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-deep"
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            {playing ? (
              <g><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></g>
            ) : (
              <polygon points="6 3 20 12 6 21 6 3" />
            )}
          </svg>
        </button>
      ) : null}
    </span>
  );
}
