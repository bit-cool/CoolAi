import { useEffect, useCallback } from 'react'

export function useKeyboardNav({
  enabled = true,
  onArrowKeyCallback,
}: {
  enabled?: boolean
  onArrowKeyCallback?: (key: 'up' | 'down' | 'left' | 'right') => void
}) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return

      switch (event.key) {
        case 'ArrowUp':
        case 'ArrowDown':
        case 'ArrowLeft':
        case 'ArrowRight':
          event.preventDefault()
          onArrowKeyCallback?.(
            event.key === 'ArrowUp' ? 'up' :
            event.key === 'ArrowDown' ? 'down' :
            event.key === 'ArrowLeft' ? 'left' : 'right'
          )
          break
      }
    },
    [enabled, onArrowKeyCallback]
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])
}
