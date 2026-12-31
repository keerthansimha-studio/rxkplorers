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
          className="absolute -right-1.5 -bottom-1.5 grid grid-cols-1 h-[44px] w-[44px] cursor-pointer place-items-center border border-ink bg-white/90 text-black"
        >
          <span aria-hidden="true" className="font-mono text-[10px] leading-none">
            {playing ? '❚❚' : '▶'}
          </span>
        </button>
      ) : null}
    </span>
  );
}
