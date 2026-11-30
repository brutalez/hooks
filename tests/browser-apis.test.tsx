import { act, render, renderHook, screen } from "@testing-library/react"
import {
  useCopyToClipboard,
  useIntersectionObserver,
  useResizeObserver,
} from "../src"

afterEach(() => vi.unstubAllGlobals())

describe("useIntersectionObserver", () => {
  let trigger: (entries: Partial<IntersectionObserverEntry>[]) => void
  const disconnect = vi.fn()

  beforeEach(() => {
    disconnect.mockClear()
    class MockIO {
      constructor(cb: IntersectionObserverCallback) {
        trigger = (entries) =>
          cb(
            entries as IntersectionObserverEntry[],
            this as unknown as IntersectionObserver,
          )
      }
      observe = vi.fn()
      unobserve = vi.fn()
      disconnect = disconnect
    }
    vi.stubGlobal("IntersectionObserver", MockIO)
  })

  function Probe({ freeze = false }: { freeze?: boolean }) {
    const { ref, isIntersecting } = useIntersectionObserver({
      freezeOnceVisible: freeze,
    })
    return <div ref={ref}>{isIntersecting ? "in" : "out"}</div>
  }

  it("reports visibility and disconnects on unmount", () => {
    const { unmount } = render(<Probe />)
    expect(screen.getByText("out")).toBeTruthy()
    act(() => trigger([{ isIntersecting: true }]))
    expect(screen.getByText("in")).toBeTruthy()
    unmount()
    expect(disconnect).toHaveBeenCalled()
  })

  it("stops observing once visible when freezeOnceVisible is set", () => {
    render(<Probe freeze />)
    act(() => trigger([{ isIntersecting: true }]))
    expect(disconnect).toHaveBeenCalled()
  })
})

describe("useResizeObserver", () => {
  let trigger: (
    entries: { contentRect: { width: number; height: number } }[],
  ) => void

  beforeEach(() => {
    class MockRO {
      constructor(cb: ResizeObserverCallback) {
        trigger = (entries) =>
          cb(
            entries as unknown as ResizeObserverEntry[],
            this as unknown as ResizeObserver,
          )
      }
      observe = vi.fn()
      unobserve = vi.fn()
      disconnect = vi.fn()
    }
    vi.stubGlobal("ResizeObserver", MockRO)
  })

  function Probe() {
    const { ref, width, height } = useResizeObserver<HTMLDivElement>()
    return <div ref={ref}>{`${width ?? "?"}x${height ?? "?"}`}</div>
  }

  it("reports the observed size", () => {
    render(<Probe />)
    expect(screen.getByText("?x?")).toBeTruthy()
    act(() => trigger([{ contentRect: { width: 120, height: 40 } }]))
    expect(screen.getByText("120x40")).toBeTruthy()
  })
})

describe("useCopyToClipboard", () => {
  function setClipboard(writeText: (t: string) => Promise<void>) {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    })
  }

  it("copies text and stores it", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    setClipboard(writeText)
    const { result } = renderHook(() => useCopyToClipboard())
    let ok = false
    await act(async () => {
      ok = await result.current[1]("hello")
    })
    expect(ok).toBe(true)
    expect(writeText).toHaveBeenCalledWith("hello")
    expect(result.current[0]).toBe("hello")
  })

  it("returns false when copying fails", async () => {
    setClipboard(vi.fn().mockRejectedValue(new Error("denied")))
    const { result } = renderHook(() => useCopyToClipboard())
    let ok = true
    await act(async () => {
      ok = await result.current[1]("nope")
    })
    expect(ok).toBe(false)
    expect(result.current[0]).toBeNull()
  })
})
