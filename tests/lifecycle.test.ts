import { renderHook } from "@testing-library/react"
import { useIsMounted, useUnmount, useUpdateEffect } from "../src"

describe("useIsMounted", () => {
  it("is true while mounted and false after unmount", () => {
    const { result, unmount } = renderHook(() => useIsMounted())
    expect(result.current()).toBe(true)
    unmount()
    expect(result.current()).toBe(false)
  })
})

describe("useUnmount", () => {
  it("calls the latest callback once on unmount", () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender, unmount } = renderHook(({ fn }) => useUnmount(fn), {
      initialProps: { fn: first },
    })
    rerender({ fn: second })
    expect(second).not.toHaveBeenCalled()
    unmount()
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })
})

describe("useUpdateEffect", () => {
  it("skips the first render and runs on updates", () => {
    const effect = vi.fn()
    const { rerender } = renderHook(({ n }) => useUpdateEffect(effect, [n]), {
      initialProps: { n: 0 },
    })
    expect(effect).not.toHaveBeenCalled()
    rerender({ n: 1 })
    expect(effect).toHaveBeenCalledTimes(1)
    rerender({ n: 1 })
    expect(effect).toHaveBeenCalledTimes(1)
  })
})
