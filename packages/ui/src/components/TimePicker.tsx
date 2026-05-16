import { HTMLAttributes, forwardRef, useState } from 'react'
import { cn } from '../utils/cn'

export interface TimePickerProps extends HTMLAttributes<HTMLDivElement> {
  value?: string
  onChange?: (time: string) => void
}

export const TimePicker = forwardRef<HTMLDivElement, TimePickerProps>(
  ({ className, value, onChange, ...props }, ref) => {
    const [time, setTime] = useState(value || '00:00')

    const handleChange = (newTime: string) => {
      setTime(newTime)
      onChange?.(newTime)
    }

    return (
      <div ref={ref} className={cn('w-full', className)} {...props}>
        <input
          type="time"
          value={time}
          onChange={(e) => handleChange(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    )
  }
)

TimePicker.displayName = 'TimePicker'
