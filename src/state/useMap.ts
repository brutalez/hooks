import { useMemo, useRef, useState } from "react"

/** Immutable-update wrapper around `Map`. */
export function useMap<K, V>(initial: readonly (readonly [K, V])[] = []) {
  const initialRef = useRef(initial)
  const [map, setMap] = useState(() => new Map<K, V>(initial))

  const actions = useMemo(
    () => ({
      set: (key: K, value: V) =>
        setMap((prev) => new Map(prev).set(key, value)),
      remove: (key: K) =>
        setMap((prev) => {
          if (!prev.has(key)) return prev
          const next = new Map(prev)
          next.delete(key)
          return next
        }),
      clear: () => setMap(new Map()),
      reset: () => setMap(new Map(initialRef.current)),
    }),
    [],
  )

  return {
    map,
    has: (key: K) => map.has(key),
    get: (key: K) => map.get(key),
    ...actions,
  }
}
