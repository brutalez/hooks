import { useEffect, useRef } from "react"

/** Sets `document.title`. Optionally restores the previous title on unmount. */
export function useDocumentTitle(title: string, restoreOnUnmount = false) {
  const previous = useRef<string | null>(null)

  useEffect(() => {
    if (previous.current === null) previous.current = document.title
    document.title = title
  }, [title])

  useEffect(
    () => () => {
      if (restoreOnUnmount && previous.current !== null)
        document.title = previous.current
    },
    [restoreOnUnmount],
  )
}
