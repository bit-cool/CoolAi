import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '../utils/cn'

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'destructive' | 'success' | 'warning'
}

const AlertVariants = {
  default: 'bg-gray-50 border-gray-200 text-gray-900',
  destructive: 'bg-red-50 border-red-200 text-red-800',
  success: 'bg-green-50 border-green-200 text-green-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'p-4 border rounded-lg',
          AlertVariants[variant],
          className
        )}
        role="alert"
        {...props}
      >
        {children}
      </div>
    )
  }
)

Alert.displayName = 'Alert'

export function AlertTitle({ className, children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h4 className={cn('font-semibold mb-1', className)} {...props}>
      {children}
    </h4>
  )
}

export function AlertDescription({ className, children, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn('text-sm opacity-90', className)} {...props}>
      {children}
    </p>
  )
}
