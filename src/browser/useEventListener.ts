import { useEffect, type RefObject } from "react"
import { useLatest } from "../state/useLatest"

type Target = RefObject<EventTarget | null> | EventTarget | null | undefined

export function useEventListener<K extends keyof WindowEventMap>(
  type: K,
  handler: (event: WindowEventMap[K]) => void,
  target?: undefined,
  options?: AddEventListenerOptions,
): void
export function useEventListener<K extends keyof DocumentEventMap>(
  type: K,
  handler: (event: DocumentEventMap[K]) => void,
  target: Document,
  options?: AddEventListenerOptions,
): void
export function useEventListener<K extends keyof HTMLElementEventMap>(
  type: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  target: RefObject<HTMLElement | null> | HTMLElement | null,
  options?: AddEventListenerOptions,
): void
/** Attach a DOM event listener with automatic cleanup. Defaults to `window`. */
export function useEventListener(
  type: string,
  handler: (event: any) => void,
  target?: Target,
  options?: AddEventListenerOptions,
) {
  const handlerRef = useLatest(handler)
  const { capture, passive, once } = options ?? {}

  useEffect(() => {
    const el: EventTarget | null | undefined =
      target === undefined
        ? typeof window !== "undefined"
          ? window
          : null
        : target && "current" in target
          ? target.current
          : (target as EventTarget | null)
    if (!el?.addEventListener) return

    const listener = (event: Event) => handlerRef.current(event)
    const opts = { capture, passive, once }
    el.addEventListener(type, listener, opts)
    return () => el.removeEventListener(type, listener, opts)
  }, [type, target, capture, passive, once, handlerRef])
}
