import { HTMLAttributes, forwardRef, ReactNode } from 'react'
import { cn } from '../utils/cn'

export interface LayoutProps extends HTMLAttributes<HTMLDivElement> {}

export const Container = forwardRef<HTMLDivElement, LayoutProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8', className)} {...props}>
        {children}
      </div>
    )
  }
)

Container.displayName = 'Container'

export const Flex = forwardRef<HTMLDivElement, LayoutProps & { direction?: 'row' | 'col', justify?: 'start' | 'end' | 'center' | 'between' | 'around', items?: 'start' | 'end' | 'center' | 'baseline' | 'stretch', gap?: '0' | '1' | '2' | '4' | '6' | '8' }>(
  ({ className, children, direction = 'row', justify, items, gap = '4', ...props }, ref) => {
    const directionClasses = {
      row: 'flex-row',
      col: 'flex-col',
    }
    
    const justifyClasses = {
      start: 'justify-start',
      end: 'justify-end',
      center: 'justify-center',
      between: 'justify-between',
      around: 'justify-around',
    }
    
    const itemsClasses = {
      start: 'items-start',
      end: 'items-end',
      center: 'items-center',
      baseline: 'items-baseline',
      stretch: 'items-stretch',
    }
    
    const gapClasses = {
      '0': 'gap-0',
      '1': 'gap-1',
      '2': 'gap-2',
      '4': 'gap-4',
      '6': 'gap-6',
      '8': 'gap-8',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'flex',
          directionClasses[direction],
          justify && justifyClasses[justify],
          items && itemsClasses[items],
          gapClasses[gap],
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

Flex.displayName = 'Flex'

export const Stack = forwardRef<HTMLDivElement, LayoutProps & { gap?: '0' | '1' | '2' | '4' | '6' | '8' }>(
  ({ className, children, gap = '4', ...props }, ref) => {
    const gapClasses = {
      '0': 'space-y-0',
      '1': 'space-y-1',
      '2': 'space-y-2',
      '4': 'space-y-4',
      '6': 'space-y-6',
      '8': 'space-y-8',
    }

    return (
      <div ref={ref} className={cn('flex flex-col', gapClasses[gap], className)} {...props}>
        {children}
      </div>
    )
  }
)

Stack.displayName = 'Stack'

export const Grid = forwardRef<HTMLDivElement, LayoutProps & { cols?: number, gap?: '0' | '1' | '2' | '4' | '6' | '8' }>(
  ({ className, children, cols = 2, gap = '4', ...props }, ref) => {
    const gapClasses = {
      '0': 'gap-0',
      '1': 'gap-1',
      '2': 'gap-2',
      '4': 'gap-4',
      '6': 'gap-6',
      '8': 'gap-8',
    }

    const colClasses = {
      1: 'grid-cols-1',
      2: 'grid-cols-1 md:grid-cols-2',
      3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
      4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
    }

    return (
      <div ref={ref} className={cn('grid', colClasses[cols as keyof typeof colClasses], gapClasses[gap], className)} {...props}>
        {children}
      </div>
    )
  }
)

Grid.displayName = 'Grid'
