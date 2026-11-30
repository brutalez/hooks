import { useCallback, useMemo, useRef, useSyncExternalStore } from "react"

const CUSTOM_EVENT = "brutalez:storage"

type Kind = "local" | "session"

function getStorage(kind: Kind): Storage | undefined {
  try {
    if (typeof window === "undefined") return undefined
    return kind === "local" ? window.localStorage : window.sessionStorage
  } catch {
    return undefined // blocked (Safari private mode, sandboxed iframes…)
  }
}

function parse<T>(raw: string | null, fallback: T): T {
  if (raw === null) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

/** Shared engine behind useLocalStorage / useSessionStorage. */
export function useStorage<T>(
  kind: Kind,
  key: string,
  initialValue: T | (() => T),
) {
  const initialRef = useRef<{ value: T } | null>(null)
  if (initialRef.current === null) {
    initialRef.current = {
      value:
        typeof initialValue === "function"
          ? (initialValue as () => T)()
          : initialValue,
    }
  }
  const initial = initialRef.current.value

  const subscribe = useCallback((onChange: () => void) => {
    window.addEventListener("storage", onChange) // other tabs
    window.addEventListener(CUSTOM_EVENT, onChange) // same tab, other hooks
    return () => {
      window.removeEventListener("storage", onChange)
      window.removeEventListener(CUSTOM_EVENT, onChange)
    }
  }, [])

  const raw = useSyncExternalStore(
    subscribe,
    () => getStorage(kind)?.getItem(key) ?? null,
    () => null, // server snapshot → initial value, no hydration mismatch
  )

  const value = useMemo(() => parse(raw, initial), [raw, initial])

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const storage = getStorage(kind)
      if (!storage) return
      const prev = parse(storage.getItem(key), initial)
      const resolved =
        typeof next === "function" ? (next as (p: T) => T)(prev) : next
      try {
        storage.setItem(key, JSON.stringify(resolved))
        window.dispatchEvent(new Event(CUSTOM_EVENT))
      } catch {
        /* quota exceeded or serialization error: ignore */
      }
    },
    [kind, key, initial],
  )

  const remove = useCallback(() => {
    getStorage(kind)?.removeItem(key)
    window.dispatchEvent(new Event(CUSTOM_EVENT))
  }, [kind, key])

  return [value, set, remove] as const
}
