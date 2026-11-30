import { useStorage } from "./useStorage"

/** State persisted in `localStorage`, synced across hooks and tabs. SSR-safe. */
export function useLocalStorage<T>(key: string, initialValue: T | (() => T)) {
  return useStorage("local", key, initialValue)
}
