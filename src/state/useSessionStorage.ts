import { useStorage } from "./useStorage"

/** State persisted in `sessionStorage`, synced across hooks. SSR-safe. */
export function useSessionStorage<T>(key: string, initialValue: T | (() => T)) {
  return useStorage("session", key, initialValue)
}
