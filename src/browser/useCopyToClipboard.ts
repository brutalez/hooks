import { useCallback, useState } from "react"

function legacyCopy(text: string) {
  const area = document.createElement("textarea")
  area.value = text
  area.setAttribute("readonly", "")
  area.style.position = "fixed"
  area.style.opacity = "0"
  document.body.appendChild(area)
  area.select()
  try {
    if (!document.execCommand("copy")) throw new Error("copy command failed")
  } finally {
    document.body.removeChild(area)
  }
}

/** `[copiedText, copy]`. `copy()` resolves `true` on success, `false` on failure. */
export function useCopyToClipboard(): [
  string | null,
  (text: string) => Promise<boolean>,
] {
  const [copied, setCopied] = useState<string | null>(null)

  const copy = useCallback(async (text: string) => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        legacyCopy(text)
      }
      setCopied(text)
      return true
    } catch {
      setCopied(null)
      return false
    }
  }, [])

  return [copied, copy]
}
