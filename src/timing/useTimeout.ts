import { useEffect } from "react"
import { useLatest } from "../state/useLatest"

/** Declarative `setTimeout`. Pass `null` to disable. */
export function useTimeout(callback: () => void, delay: number | null) {
  const ref = useLatest(callback)
  useEffect(() => {
    if (delay === null) return
    const id = setTimeout(() => ref.current(), delay)
    return () => clearTimeout(id)
  }, [delay, ref])
}
