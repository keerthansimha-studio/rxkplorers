import { forwardRef } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils.js';

/**
 * Side panel built on the accessible Radix Dialog primitive (the same
 * foundation Shadcn UI uses for Sheet).
 */
export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

export const SheetContent = forwardRef(function SheetContent(
  { className, children, side = 'right', closeLabel = 'Close panel', ...props },
  ref
) {
  const sideClasses = {
    right: 'inset-y-0 right-0 h-full w-[min(88vw,24rem)] border-l',
    left: 'inset-y-0 left-0 h-full w-[min(88vw,24rem)] border-r',
    bottom: 'inset-x-0 bottom-0 max-h-[88vh] border-t'
  };
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-night/85" />
      <DialogPrimitive.Content
        ref={ref}
        className={cn(
          'fixed z-50 overflow-y-auto border-editorial bg-cream p-6 text-black focus:outline-none',
          sideClasses[side] || sideClasses.right,
          className
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          aria-label={closeLabel}
          className="absolute right-3 top-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-editorial bg-white text-black hover:bg-yellow"
        >
          <X size={18} strokeWidth={1.5} className="h-5 w-5" aria-hidden="true" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});

export const SheetHeader = function SheetHeader({ className, ...props }) {
  return <div className={cn('mb-4 flex flex-col gap-1.5 pr-10', className)} {...props} />;
};

export const SheetTitle = forwardRef(function SheetTitle({ className, ...props }, ref) {
  return (
    <DialogPrimitive.Title
      ref={ref}
      className={cn('font-display text-2xl font-bold', className)}
      {...props}
    />
  );
});

export const SheetDescription = forwardRef(function SheetDescription({ className, ...props }, ref) {
  return (
    <DialogPrimitive.Description
      ref={ref}
      className={cn('text-sm text-ink', className)}
      {...props}
    />
  );
});
