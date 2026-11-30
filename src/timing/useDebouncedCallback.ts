import { useCallback, useEffect, useMemo, useRef } from "react"
import { useLatest } from "../state/useLatest"

/** Debounced version of `fn`. Always calls the latest `fn`; cancels on unmount. */
export function useDebouncedCallback<A extends unknown[]>(
  fn: (...args: A) => void,
  delay = 500,
) {
  const fnRef = useLatest(fn)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const cancel = useCallback(() => {
    if (timer.current !== undefined) {
      clearTimeout(timer.current)
      timer.current = undefined
    }
  }, [])

  const debounced = useCallback(
    (...args: A) => {
      cancel()
      timer.current = setTimeout(() => {
        timer.current = undefined
        fnRef.current(...args)
      }, delay)
    },
    [cancel, delay, fnRef],
  )

  useEffect(() => cancel, [cancel])

  return useMemo(
    () => Object.assign(debounced, { cancel }),
    [debounced, cancel],
  )
}
