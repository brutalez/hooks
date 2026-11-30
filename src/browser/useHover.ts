import { useEffect, useState } from "react"

/** Returns `[ref, isHovered]`. Attach `ref` to any element. */
export function useHover<T extends HTMLElement = HTMLElement>() {
  const [node, setNode] = useState<T | null>(null)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    if (!node) return
    const on = () => setHovered(true)
    const off = () => setHovered(false)
    node.addEventListener("mouseenter", on)
    node.addEventListener("mouseleave", off)
    return () => {
      node.removeEventListener("mouseenter", on)
      node.removeEventListener("mouseleave", off)
    }
  }, [node])

  return [setNode, hovered] as const
}
