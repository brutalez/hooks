import { useRef } from "react"
import { useIsomorphicLayoutEffect } from "../lifecycle/useIsomorphicLayoutEffect"

/** Ref that always holds the latest value. Avoids stale closures in callbacks. */
export function useLatest<T>(value: T) {
  const ref = useRef(value)
  useIsomorphicLayoutEffect(() => {
    ref.current = value
  })
  return ref
}
