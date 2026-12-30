import { forwardRef } from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '../../lib/utils.js';

export const Tabs = TabsPrimitive.Root;

export const TabsList = forwardRef(function TabsList({ className, ...props }, ref) {
  return (
    <TabsPrimitive.List
      ref={ref}
      className={cn('flex flex-wrap items-stretch gap-0 border-b border-editorial', className)}
      {...props}
    />
  );
});

export const TabsTrigger = forwardRef(function TabsTrigger({ className, ...props }, ref) {
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(
        'min-h-[44px] border-b-2 border-transparent px-4 py-2 font-mono text-sm font-medium text-ink transition-colors hover:text-black data-[state=active]:border-yellow data-[state=active]:bg-cream data-[state=active]:text-black focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-black',
        className
      )}
      {...props}
    />
  );
});

export const TabsContent = forwardRef(function TabsContent({ className, ...props }, ref) {
  return (
    <TabsPrimitive.Content
      ref={ref}
      className={cn('mt-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black', className)}
      {...props}
    />
  );
});
