import { useEffect } from "react"
import { useLatest } from "../state/useLatest"

/** Declarative `setInterval`. Pass `null` to pause. */
export function useInterval(callback: () => void, delay: number | null) {
  const ref = useLatest(callback)
  useEffect(() => {
    if (delay === null) return
    const id = setInterval(() => ref.current(), delay)
    return () => clearInterval(id)
  }, [delay, ref])
}
