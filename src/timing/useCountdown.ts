import { useCallback, useEffect, useState } from "react"
import { useInterval } from "./useInterval"

/** Counts down in whole seconds. */
export function useCountdown(seconds: number, autoStart = false) {
  const [count, setCount] = useState(seconds)
  const [isRunning, setIsRunning] = useState(autoStart)

  useInterval(
    () => setCount((c) => Math.max(0, c - 1)),
    isRunning ? 1000 : null,
  )

  useEffect(() => {
    if (count === 0) setIsRunning(false)
  }, [count])

  const start = useCallback(() => setIsRunning(true), [])
  const stop = useCallback(() => setIsRunning(false), [])
  const reset = useCallback(() => {
    setCount(seconds)
    setIsRunning(false)
  }, [seconds])

  return { count, isRunning, start, stop, reset }
}
