import { useEffect, useState } from "react"

/** Observe an element's content size. Attach the returned `ref` to an element. */
export function useResizeObserver<T extends Element = HTMLElement>() {
  const [node, setNode] = useState<T | null>(null)
  const [size, setSize] = useState<{ width?: number; height?: number }>({})

  useEffect(() => {
    if (!node || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize((prev) =>
        prev.width === width && prev.height === height
          ? prev
          : { width, height },
      )
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [node])

  return { ref: setNode, ...size }
}
