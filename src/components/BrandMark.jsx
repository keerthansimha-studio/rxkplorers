const LOOP_PATH =
  'M12 4.5a7.5 7.5 0 1 0 7.5 7.5c0-3-2.2-5.2-5-5.2-2.3 0-4.2 1.9-4.2 4.2 0 1.8 1.4 3.2 3.2 3.2';

/**
 * The RxKplorers wordmark: crisp display lettering where the "o" is a coral
 * circle holding the ink loop glyph. The glyph is decorative, so the full
 * name stays in the accessible text.
 */
export default function BrandMark({ className = 'text-xl', glyphClassName = '' }) {
  return (
    <span className={`inline-flex items-baseline font-display font-semibold tracking-tight text-ink ${className}`}>
      RxKpl
      <span
        aria-hidden="true"
        className={`mx-[0.06em] inline-grid h-[0.72em] w-[0.72em] translate-y-[0.08em] place-items-center rounded-full bg-coral ${glyphClassName}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="#1C1C1A"
          strokeWidth="2.4"
          strokeLinecap="round"
          className="h-[0.52em] w-[0.52em]"
        >
          <path d={LOOP_PATH} />
        </svg>
      </span>
      rs
    </span>
  );
}
