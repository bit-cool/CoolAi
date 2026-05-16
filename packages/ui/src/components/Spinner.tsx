import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '../utils/cn'
import { Loader2 } from 'lucide-react'

export interface SpinnerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const SpinnerSizes = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-12 h-12',
}

export const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(
  ({ className, size = 'md', ...props }, ref) => {
  return (
    <div ref={ref} className={cn('flex items-center justify-center', className)} {...props}>
      <Loader2 className={cn('animate-spin text-blue-600', SpinnerSizes[size])} />
    </div>
  )
})

Spinner.displayName = 'Spinner'
