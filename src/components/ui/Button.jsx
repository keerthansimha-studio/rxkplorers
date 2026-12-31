import { forwardRef } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils.js';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-none border font-mono text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'rounded-lg bg-yellow text-night transition-colors duration-150 hover:bg-[#2A2A26] hover:text-white',
        ink: 'border-editorial bg-night text-herotext hover:bg-editorial',
        outline: 'rounded-lg border border-editorial bg-white text-black transition-colors duration-150 hover:bg-cream',
        ghost: 'border-transparent bg-transparent text-black hover:bg-cream'
      },
      size: {
        // Comfortable touch target on the default size.
        default: 'min-h-[44px] px-5 py-2',
        sm: 'min-h-[36px] px-3 py-1.5 text-xs',
        lg: 'min-h-[52px] px-7 py-3 text-base',
        icon: 'min-h-[44px] min-w-[44px] p-2'
      }
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default'
    }
  }
);

export const Button = forwardRef(function Button(
  { className, variant, size, type = 'button', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
});
