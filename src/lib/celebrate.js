import confetti from 'canvas-confetti';

/**
 * Celebration burst restricted to the approved palette. Honors
 * prefers-reduced-motion via canvas-confetti's built-in flag, so motion-safe
 * visitors get the burst and everyone else gets a quiet, static state.
 * Wrapped defensively: environments without a canvas 2D context must never
 * break the interaction that triggered it.
 */
export function celebrate() {
  try {
    confetti({
      particleCount: 90,
      spread: 70,
      startVelocity: 38,
      scalar: 0.9,
      disableForReducedMotion: true,
      colors: ['#C4F041', '#E8764F', '#FFFFFF', '#1C1C1A'],
      origin: { y: 0.7 }
    });
  } catch {
    // No canvas support: the interaction itself still completes.
  }
}
