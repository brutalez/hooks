import { useMemo, useRef, useState } from "react"

/** Immutable-update wrapper around `Set`. */
export function useSet<T>(initial: readonly T[] = []) {
  const initialRef = useRef(initial)
  const [set, setSet] = useState(() => new Set(initial))

  const actions = useMemo(
    () => ({
      add: (value: T) =>
        setSet((prev) => (prev.has(value) ? prev : new Set(prev).add(value))),
      remove: (value: T) =>
        setSet((prev) => {
          if (!prev.has(value)) return prev
          const next = new Set(prev)
          next.delete(value)
          return next
        }),
      toggle: (value: T) =>
        setSet((prev) => {
          const next = new Set(prev)
          next.has(value) ? next.delete(value) : next.add(value)
          return next
        }),
      clear: () => setSet(new Set()),
      reset: () => setSet(new Set(initialRef.current)),
    }),
    [],
  )

  return { set, has: (value: T) => set.has(value), ...actions }
}
