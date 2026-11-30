import { useEffect, useState } from "react"

export interface UseIntersectionObserverOptions {
  threshold?: number | number[]
  root?: Element | Document | null
  rootMargin?: string
  /** Stop observing after the element became visible once. */
  freezeOnceVisible?: boolean
}

/** Observe element visibility. Attach the returned `ref` to an element. */
export function useIntersectionObserver({
  threshold = 0,
  root = null,
  rootMargin = "0%",
  freezeOnceVisible = false,
}: UseIntersectionObserverOptions = {}) {
  const [node, setNode] = useState<Element | null>(null)
  const [entry, setEntry] = useState<IntersectionObserverEntry>()
  const frozen = freezeOnceVisible && !!entry?.isIntersecting
  const thresholdKey = JSON.stringify(threshold)

  useEffect(() => {
    if (!node || frozen || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(([e]) => setEntry(e), {
      threshold: JSON.parse(thresholdKey),
      root,
      rootMargin,
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [node, frozen, root, rootMargin, thresholdKey])

  return { ref: setNode, entry, isIntersecting: !!entry?.isIntersecting }
}
