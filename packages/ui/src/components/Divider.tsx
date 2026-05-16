import { forwardRef, HTMLAttributes } from 'react'
import { cn } from '../utils/cn'

export type DividerProps = HTMLAttributes<HTMLDivElement> & {
  orientation?: 'horizontal' | 'vertical'
}

export const Divider = forwardRef<HTMLDivElement, DividerProps>(
  ({ className, orientation = 'horizontal', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          orientation === 'horizontal' && 'w-full h-px bg-gray-200',
          orientation === 'vertical' && 'h-full w-px bg-gray-200',
          className
        )}
        role="separator"
        {...props}
      />
    )
  }
)

Divider.displayName = 'Divider'
