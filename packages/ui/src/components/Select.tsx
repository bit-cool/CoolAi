import { forwardRef, SelectHTMLAttributes, HTMLAttributes } from 'react'
import { cn } from '../utils/cn'
import { ChevronDown } from 'lucide-react'

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div className="relative">
        <select
          ref={ref}
          className={cn(
            'w-full px-4 py-2 border border-gray-300 rounded-lg bg-white',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
            'transition-all duration-200 appearance-none',
            className
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
      </div>
    )
  }
)

Select.displayName = 'Select'

export function SelectTrigger({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex items-center justify-between px-4 py-2 border border-gray-300 rounded-lg cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function SelectValue({ className, children, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('text-gray-700', className)} {...props}>{children}</span>
}

export function SelectContent({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50', className)} {...props}>{children}</div>
}

export function SelectItem({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-4 py-2 hover:bg-gray-100 cursor-pointer', className)} {...props}>{children}</div>
}
