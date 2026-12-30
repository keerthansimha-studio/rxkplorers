import { forwardRef } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

export const badgeVariants = cva(
  'inline-flex items-center gap-1 border px-2.5 py-0.5 font-mono text-xs font-medium tracking-wide',
  {
    variants: {
      variant: {
        default: 'border-black bg-yellow text-black',
        ink: 'border-editorial bg-black text-cream',
        outline: 'border-ink bg-white text-black',
        muted: 'border-ink/50 bg-cream text-ink'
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
