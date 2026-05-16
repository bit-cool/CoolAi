import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '../utils/cn'

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

const TagVariants = {
  default: 'bg-gray-100 text-gray-900',
  primary: 'bg-blue-100 text-blue-900',
  secondary: 'bg-purple-100 text-purple-900',
  success: 'bg-green-100 text-green-900',
  warning: 'bg-yellow-100 text-yellow-900',
  danger: 'bg-red-100 text-red-900',
}

const TagSizes = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base',
}

export const Tag = forwardRef<HTMLSpanElement, TagProps>(
  ({ className, variant = 'default', size = 'md', children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn('inline-flex items-center rounded-full font-medium', TagVariants[variant], TagSizes[size], className)}
        {...props}
      >
        {children}
      </span>
    )
  }
)

Tag.displayName = 'Tag'
