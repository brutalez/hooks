import { useEffect, type RefObject } from "react"
import { useLatest } from "../state/useLatest"

type OutsideEvent =
  | "mousedown"
  | "mouseup"
  | "click"
  | "touchstart"
  | "touchend"

/** Calls `handler` when a pointer event happens outside the referenced element. */
export function useOnClickOutside<T extends HTMLElement>(
  ref: RefObject<T | null>,
  handler: (event: MouseEvent | TouchEvent) => void,
  events: OutsideEvent[] = ["mousedown", "touchstart"],
) {
  const handlerRef = useLatest(handler)
  const key = events.join(",")

  useEffect(() => {
    const listener = (event: Event) => {
      const el = ref.current
      if (!el || el.contains(event.target as Node)) return
      handlerRef.current(event as MouseEvent | TouchEvent)
    }
    const list = key.split(",") as OutsideEvent[]
    list.forEach((e) => document.addEventListener(e, listener))
    return () => list.forEach((e) => document.removeEventListener(e, listener))
  }, [ref, key, handlerRef])
}
