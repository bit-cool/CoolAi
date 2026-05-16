import { HTMLAttributes, forwardRef } from 'react'
import { cn } from '../utils/cn'

export interface TypographyProps extends HTMLAttributes<HTMLHeadingElement | HTMLParagraphElement> {}

export const H1 = forwardRef<HTMLHeadingElement, TypographyProps>(
  ({ className, children, ...props }, ref) => (
    <h1 ref={ref} className={cn('text-4xl font-bold text-gray-900', className)} {...props}>{children}</h1>
  )
)

H1.displayName = 'H1'

export const H2 = forwardRef<HTMLHeadingElement, TypographyProps>(
  ({ className, children, ...props }, ref) => (
    <h2 ref={ref} className={cn('text-3xl font-semibold text-gray-900', className)} {...props}>{children}</h2>
  )
)

H2.displayName = 'H2'

export const H3 = forwardRef<HTMLHeadingElement, TypographyProps>(
  ({ className, children, ...props }, ref) => (
    <h3 ref={ref} className={cn('text-2xl font-semibold text-gray-900', className)} {...props}>{children}</h3>
  )
)

H3.displayName = 'H3'

export const H4 = forwardRef<HTMLHeadingElement, TypographyProps>(
  ({ className, children, ...props }, ref) => (
    <h4 ref={ref} className={cn('text-xl font-medium text-gray-900', className)} {...props}>{children}</h4>
  )
)

H4.displayName = 'H4'

export const P = forwardRef<HTMLParagraphElement, TypographyProps>(
  ({ className, children, ...props }, ref) => (
    <p ref={ref} className={cn('text-gray-700', className)} {...props}>{children}</p>
  )
)

P.displayName = 'P'

export const Muted = forwardRef<HTMLParagraphElement, TypographyProps>(
  ({ className, children, ...props }, ref) => (
    <p ref={ref} className={cn('text-gray-500 text-sm', className)} {...props}>{children}</p>
  )
)

Muted.displayName = 'Muted'

export const Small = forwardRef<HTMLParagraphElement, TypographyProps>(
  ({ className, children, ...props }, ref) => (
    <p ref={ref} className={cn('text-xs text-gray-600', className)} {...props}>{children}</p>
  )
)

Small.displayName = 'Small'
