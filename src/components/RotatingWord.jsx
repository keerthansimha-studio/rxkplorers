import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/useMotion.js';

const HOLD_MS = 2500;
const OUT_MS = 900;
const IN_MS = 160;

const CELL = '[grid-area:1/1]';

/**
 * M1 rotating word: the outgoing word's letters collapse per-letter
 * (ink-faint color, 4px blur, opacity 0, ~30ms stagger), the next word
 * snaps cleanly in. The invisible sizer renders EVERY candidate word
 * stacked in the same grid cell, so the wrapper always reserves the widest
 * word's width and text around it never shifts (CLS = 0). Under
 * prefers-reduced-motion the first word renders statically.
 */
export default function RotatingWord({ words, className = '' }) {
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('hold'); // hold -> out -> in

  useEffect(() => {
    if (reduced) return undefined;
    const timers = [];

    function cycle() {
      timers.push(window.setTimeout(() => setPhase('out'), HOLD_MS));
      timers.push(window.setTimeout(() => {
        setIndex((value) => (value + 1) % words.length);
        setPhase('in');
      }, HOLD_MS + OUT_MS));
      timers.push(window.setTimeout(() => setPhase('hold'), HOLD_MS + OUT_MS + IN_MS));
    }
    cycle();
    // One cycle is HOLD -> OUT -> IN; the next HOLD belongs to the new word.
    const interval = window.setInterval(cycle, HOLD_MS + OUT_MS + IN_MS);
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      window.clearInterval(interval);
    };
  }, [reduced, words.length]);

  const word = reduced ? words[0] : words[index];
  const letters = [...word];
  // Devanagari (and other Indic scripts) shape conjuncts across codepoints:
  // per-letter spans break shaping and show dotted-circle artifacts, so
  // those scripts fade the whole word as one unit (same M1 vocabulary,
  // still transform/opacity/filter only, CLS 0 via the same sizer).
  const isIndic = /[\u0900-\u097F\u0A00-\u0A7F\u0980-\u09FF]/.test(word);

  return (
    <span className={`relative inline-grid align-baseline ${className}`} aria-live="off">
      {/* invisible sizer: every candidate stacked in ONE grid cell, so the
          wrapper reserves only the widest word's single-line height */}
      <span className={`rot-sizer grid ${CELL}`} aria-hidden="true">
        {words.map((candidate) => (
          <span key={candidate} className={`rot-word ${CELL}`}>{candidate}</span>
        ))}
      </span>
      <span
        className={`rot-word block ${CELL} ${phase === 'in' ? 'is-in' : ''}`}
        data-testid="rotating-word"
        data-word={word}
      >
        {reduced ? (
          word
        ) : isIndic ? (
          <span
            className={`rot-letter ${phase === 'out' ? 'is-out' : ''}`}
          >
            {word}
          </span>
        ) : (
          letters.map((char, i) => (
            <span
              key={`${i}-${char}`}
              className={`rot-letter ${phase === 'out' ? 'is-out' : ''}`}
              style={{ transitionDelay: `${i * 30}ms` }}
            >
              {char}
            </span>
          ))
        )}
      </span>
    </span>
  );
}
