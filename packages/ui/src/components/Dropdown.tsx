import { HTMLAttributes, forwardRef, useState, useRef, useEffect } from 'react'
import { cn } from '../utils/cn'
import { useOutsideClick } from '../hooks/useOutsideClick'
import { ChevronDown } from 'lucide-react'

interface DropdownContextValue {
  isOpen: boolean
  toggle: () => void
  close: () => void
}

const DropdownContext = createContext<DropdownContextValue | undefined>(undefined)

export interface DropdownProps extends HTMLAttributes<HTMLDivElement> {}

export const Dropdown = forwardRef<HTMLDivElement, DropdownProps>(
  ({ className, children, ...props }, ref) => {
    const [isOpen, setIsOpen] = useState(false)

    const toggle = () => setIsOpen(prev => !prev)
    const close = () => setIsOpen(false)

    const containerRef = useOutsideClick(close) as React.RefObject<HTMLDivElement>

    return (
      <DropdownContext.Provider value={{ isOpen, toggle, close }}>
        <div ref={ref} className={cn('relative inline-block', className)} {...props}>
          {children}
        </div>
      </DropdownContext.Provider>
    )
  }
)

Dropdown.displayName = 'Dropdown'

export function DropdownTrigger({ className, children, ...props }: HTMLAttributes<HTMLButtonElement>) {
  const context = useContext(DropdownContext)
  if (!context) throw new Error('DropdownTrigger must be used within Dropdown')

  return (
    <button
      type="button"
      onClick={context.toggle}
      className={cn('flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50', className)}
      {...props}
    >
      {children}
      <ChevronDown className="w-4 h-4 text-gray-500" />
    </button>
  )
}

export function DropdownContent({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  const context = useContext(DropdownContext)
  if (!context) throw new Error('DropdownContent must be used within Dropdown')

  if (!context.isOpen) return null

  return (
    <div
      className={cn(
        'absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function DropdownItem({ className, children, onClick, ...props }: HTMLAttributes<HTMLDivElement>) {
  const context = useContext(DropdownContext)
  if (!context) throw new Error('DropdownItem must be used within Dropdown')

  const handleClick = (e: React.MouseEvent) => {
    onClick?.(e)
    context.close()
  }

  return (
    <div
      onClick={handleClick}
      className={cn('px-4 py-2 cursor-pointer hover:bg-gray-100 first:rounded-t-lg last:rounded-b-lg', className)}
      {...props}
    >
      {children}
    </div>
  )
}

import { createContext, useContext } from 'react'
