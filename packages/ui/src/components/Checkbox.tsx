import { forwardRef, InputHTMLAttributes } from 'react'
import { cn } from '../utils/cn'

export interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <label className="flex items-center gap-2 cursor-pointer">
        <input
          ref={ref}
          type="checkbox"
          className={cn(
            'h-4 w-4 rounded border-gray-300 text-blue-600',
            'focus:ring-blue-500',
            className
          )}
          {...props}
        />
        {children}
      </label>
    )
  }
)

Checkbox.displayName = 'Checkbox'
