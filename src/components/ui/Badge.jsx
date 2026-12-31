import { forwardRef } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

export const badgeVariants = cva(
  'inline-flex items-center gap-1 border px-2.5 py-0.5 font-mono text-xs font-medium tracking-wide',
  {
    variants: {
      variant: {
        default: 'rounded-lg bg-yellow text-night',
        ink: 'rounded-lg border border-white/15 bg-white/10 text-herotext-2',
        outline: 'rounded-lg border-editorial bg-white text-black',
        muted: 'rounded-lg border-editorial bg-cream text-ink'
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
);

export const Badge = forwardRef(function Badge({ className, variant, ...props }, ref) {
  return <span ref={ref} className={cn(badgeVariants({ variant }), className)} {...props} />;
});
