import { useState } from "react"
import { useEventListener } from "./useEventListener"

/** `true` while the given key (`event.key`) is held down. */
export function useKeyPress(targetKey: string): boolean {
  const [pressed, setPressed] = useState(false)
  useEventListener("keydown", (e) => {
    if (e.key === targetKey) setPressed(true)
  })
  useEventListener("keyup", (e) => {
    if (e.key === targetKey) setPressed(false)
  })
  return pressed
}
