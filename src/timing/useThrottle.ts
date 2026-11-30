import { useEffect, useRef, useState } from "react"

/** Updates at most once per `interval` ms (trailing value is never lost). */
export function useThrottle<T>(value: T, interval = 500): T {
  const [throttled, setThrottled] = useState(value)
  const lastRun = useRef(Date.now())

  useEffect(() => {
    const remaining = interval - (Date.now() - lastRun.current)
    if (remaining <= 0) {
      lastRun.current = Date.now()
      setThrottled(value)
      return
    }
    const id = setTimeout(() => {
      lastRun.current = Date.now()
      setThrottled(value)
    }, remaining)
    return () => clearTimeout(id)
  }, [value, interval])

  return throttled
}
