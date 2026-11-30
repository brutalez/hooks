import {
  useEffect,
  useRef,
  type DependencyList,
  type EffectCallback,
} from "react"

/** Like `useEffect`, but skips the first render. */
export function useUpdateEffect(effect: EffectCallback, deps?: DependencyList) {
  const first = useRef(true)
  useEffect(() => {
    first.current = true // re-arm for React Strict Mode double-mount
    return () => {
      first.current = true
    }
  }, [])
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    return effect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
