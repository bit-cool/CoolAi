import { HTMLAttributes, forwardRef, useState } from 'react'
import { cn } from '../utils/cn'

export interface DatePickerProps extends HTMLAttributes<HTMLDivElement> {
  value?: Date
  onChange?: (date: Date) => void
}

export const DatePicker = forwardRef<HTMLDivElement, DatePickerProps>(
  ({ className, value, onChange, ...props }, ref) => {
    const [date, setDate] = useState(value || new Date())

    const handleChange = (newDate: Date) => {
      setDate(newDate)
      onChange?.(newDate)
    }

    return (
      <div ref={ref} className={cn('w-full', className)} {...props}>
        <input
          type="date"
          value={date.toISOString().split('T')[0]}
          onChange={(e) => handleChange(new Date(e.target.value))}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    )
  }
)

DatePicker.displayName = 'DatePicker'
