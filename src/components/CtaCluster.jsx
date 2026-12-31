import { ArrowUpRight } from 'lucide-react';

/**
 * Loopsii CTA cluster: an ink pill plus a separate 36px ink circle badge
 * with a white arrow, 8px apart, hovering together as one coordinated unit.
 * Keyboard focus draws a visible 2px ink ring around the whole cluster.
 */
export default function CtaCluster({ children, href, onClick, compact = false, className = '', testId }) {
  const pillPad = compact ? 'px-4 py-2 text-[13px]' : 'px-6 py-3 text-sm';
  const badgeSize = compact ? 'h-8 w-8' : 'h-9 w-9';

  const inner = (
    <span className="inline-flex items-center gap-2">
      <span
        className={`inline-flex items-center rounded-full bg-ink font-body font-medium text-white transition-colors duration-150 group-hover:bg-[#2A2A26] ${pillPad}`}
      >
        {children}
      </span>
      <span
        aria-hidden="true"
        className={`inline-grid ${badgeSize} place-items-center rounded-full bg-ink text-white transition-[transform,background-color] duration-150 group-hover:bg-[#2A2A26] group-hover:[&>svg]:translate-x-[2px] group-hover:[&>svg]:-translate-y-[2px]`}
      >
        <ArrowUpRight size={16} strokeWidth={1.5} className="transition-transform duration-150" />
      </span>
    </span>
  );

  const shared = `group inline-flex rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1C1A] ${className}`;

  if (href) {
    return (
      <a href={href} onClick={onClick} className={shared} data-testid={testId}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={shared} data-testid={testId}>
      {inner}
    </button>
  );
}
