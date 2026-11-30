import { useEffect } from "react"
import { useLatest } from "../state/useLatest"

/** Runs `fn` once when the component unmounts (always the latest `fn`). */
export function useUnmount(fn: () => void) {
  const ref = useLatest(fn)
  useEffect(() => () => ref.current(), [ref])
}
