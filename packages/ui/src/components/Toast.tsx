import { useToast } from '../hooks/useToast'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { cn } from '../utils/cn'
import { useEffect } from 'react'

export interface ToastProps {
  toast: {
    id: string
    type: 'success' | 'error' | 'warning' | 'info'
    title: string
    description?: string
  }
}

const ToastIcons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

const ToastColors = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
}

export function Toast({ toast }: ToastProps) {
  const { removeToast } = useToast()
  const Icon = ToastIcons[toast.type]

  useEffect(() => {
    const timer = setTimeout(() => removeToast(toast.id), 4000)
    return () => clearTimeout(timer)
  }, [removeToast, toast.id])

  return (
    <div className={cn('flex items-start gap-3 p-4 rounded-lg border shadow-lg animate-in slide-in-from-right', ToastColors[toast.type])}>
      <Icon className="w-5 h-5 mt-0.5 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold">{toast.title}</h4>
        {toast.description && <p className="text-sm mt-1 opacity-90">{toast.description}</p>}
      </div>
      <button
        onClick={() => removeToast(toast.id)}
        className="p-1 hover:bg-black/10 rounded-full"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

export function ToastContainer() {
  const { toasts } = useToast()

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} />
      ))}
    </div>
  )
}

export function toast(toast: Omit<{ id: string; type: 'success' | 'error' | 'warning' | 'info'; title: string; description?: string }, 'id'>) {
  const { toast: toastFn } = useToast()
  toastFn(toast)
}
