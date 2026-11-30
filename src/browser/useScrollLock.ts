import { useIsomorphicLayoutEffect } from "../lifecycle/useIsomorphicLayoutEffect"

/** Locks `body` scrolling while `locked` is true (modals, drawers). */
export function useScrollLock(locked = true) {
  useIsomorphicLayoutEffect(() => {
    if (!locked) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = previous
    }
  }, [locked])
}
