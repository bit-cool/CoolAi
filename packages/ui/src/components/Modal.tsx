import { HTMLAttributes, forwardRef, createContext, useContext, useState, useCallback } from 'react'
import { cn } from '../utils/cn'
import { X } from 'lucide-react'

export interface ModalProps extends HTMLAttributes<HTMLDivElement> {
  open: boolean
  onOpenChange?: (open: boolean) => void
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full'
}

interface ModalContextValue {
  open: boolean
  onClose: () => void
}

const ModalContext = createContext<ModalContextValue | undefined>(undefined)

export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  ({ className, children, open, onOpenChange, size = 'md', ...props }, ref) => {
    const handleClose = useCallback(() => {
      onOpenChange?.(false)
    }, [onOpenChange])

    return (
      <ModalContext.Provider value={{ open, onClose: handleClose }}>
        {open && (
          <>
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              onClick={handleClose}
            />
            <div
              ref={ref}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
              {...props}
            >
              <div
                className={cn(
                  'bg-white rounded-xl shadow-xl overflow-hidden w-full',
                  size === 'sm' && 'max-w-sm',
                  size === 'md' && 'max-w-md',
                  size === 'lg' && 'max-w-lg',
                  size === 'xl' && 'max-w-2xl',
                  size === 'full' && 'max-w-full',
                  className
                )}
              >
                {children}
              </div>
            </div>
          </>
        )}
      </ModalContext.Provider>
    )
  }
)

Modal.displayName = 'Modal'

export function ModalHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  const context = useContext(ModalContext)
  return (
    <div className={cn('flex items-center justify-between p-6 border-b border-gray-100', className)} {...props}>
      {children}
      <button
        onClick={context?.onClose}
        className="p-1 hover:bg-gray-100 rounded-full"
      >
        <X className="w-5 h-5 text-gray-500" />
      </button>
    </div>
  )
}

export function ModalBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-6', className)} {...props}>{children}</div>
}

export function ModalFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex justify-end gap-2 p-6 border-t border-gray-100', className)} {...props}>{children}</div>
}

export function ModalContent({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-6', className)} {...props}>{children}</div>
}
