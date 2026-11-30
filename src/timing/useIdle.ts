import { useEffect, useState } from "react"

const DEFAULT_EVENTS = [
  "mousemove",
  "mousedown",
  "keydown",
  "touchstart",
  "scroll",
  "wheel",
]

/** `true` after `timeout` ms without user activity. */
export function useIdle(
  timeout = 60_000,
  events: string[] = DEFAULT_EVENTS,
): boolean {
  const [idle, setIdle] = useState(false)
  const key = events.join(",")

  useEffect(() => {
    let id: ReturnType<typeof setTimeout>
    const reset = () => {
      setIdle(false)
      clearTimeout(id)
      id = setTimeout(() => setIdle(true), timeout)
    }
    const list = key.split(",")
    reset()
    list.forEach((e) => window.addEventListener(e, reset, { passive: true }))
    return () => {
      clearTimeout(id)
      list.forEach((e) => window.removeEventListener(e, reset))
    }
  }, [timeout, key])

  return idle
}
