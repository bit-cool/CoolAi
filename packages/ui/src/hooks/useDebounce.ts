import { useState, useCallback } from 'react'

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  const debouncedSetValue = useCallback((newValue: T) => {
    const timer = setTimeout(() => {
      setDebouncedValue(newValue)
    }, delay)
    
    return () => clearTimeout(timer)
  }, [delay])

  return debouncedValue
}
