import { useState } from "react"
import { useIsomorphicLayoutEffect } from "../lifecycle/useIsomorphicLayoutEffect"

export interface WindowSize {
  width: number
  height: number
}

/** Viewport size. Returns `initial` on the server and first render, then real values. */
export function useWindowSize(
  initial: WindowSize = { width: 0, height: 0 },
): WindowSize {
  const [size, setSize] = useState(initial)

  useIsomorphicLayoutEffect(() => {
    const update = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight })
    update()
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])

  return size
}
