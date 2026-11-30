import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react"
import {
  useDocumentTitle,
  useEventListener,
  useHover,
  useKeyPress,
  useMediaQuery,
  useOnClickOutside,
  useOnlineStatus,
  usePageVisibility,
  useScrollLock,
  useWindowSize,
} from "../src"

describe("useEventListener", () => {
  it("listens on window by default and cleans up", () => {
    const handler = vi.fn()
    const { unmount } = renderHook(() => useEventListener("resize", handler))
    window.dispatchEvent(new Event("resize"))
    expect(handler).toHaveBeenCalledTimes(1)
    unmount()
    window.dispatchEvent(new Event("resize"))
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it("listens on an element ref", () => {
    const el = document.createElement("button")
    const handler = vi.fn()
    renderHook(() => useEventListener("click", handler, { current: el }))
    el.click()
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it("always calls the latest handler", () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(({ h }) => useEventListener("resize", h), {
      initialProps: { h: first },
    })
    rerender({ h: second })
    window.dispatchEvent(new Event("resize"))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })
})

describe("useOnClickOutside", () => {
  it("fires only for clicks outside the element", () => {
    const inner = document.createElement("div")
    const outer = document.createElement("div")
    document.body.append(inner, outer)
    const handler = vi.fn()
    renderHook(() => useOnClickOutside({ current: inner }, handler))

    fireEvent.mouseDown(inner)
    expect(handler).not.toHaveBeenCalled()
    fireEvent.mouseDown(outer)
    expect(handler).toHaveBeenCalledTimes(1)

    inner.remove()
    outer.remove()
  })
})

describe("useKeyPress", () => {
  it("is true while the key is held", () => {
    const { result } = renderHook(() => useKeyPress("Escape"))
    expect(result.current).toBe(false)
    act(() => void fireEvent.keyDown(window, { key: "Escape" }))
    expect(result.current).toBe(true)
    act(() => void fireEvent.keyUp(window, { key: "Escape" }))
    expect(result.current).toBe(false)
  })

  it("ignores other keys", () => {
    const { result } = renderHook(() => useKeyPress("a"))
    act(() => void fireEvent.keyDown(window, { key: "b" }))
    expect(result.current).toBe(false)
  })
})

describe("useHover", () => {
  function Box() {
    const [ref, hovered] = useHover<HTMLDivElement>()
    return (
      <div ref={ref} data-testid="box">
        {hovered ? "hovered" : "idle"}
      </div>
    )
  }

  it("tracks mouse enter and leave", () => {
    render(<Box />)
    const box = screen.getByTestId("box")
    expect(box.textContent).toBe("idle")
    fireEvent.mouseEnter(box)
    expect(box.textContent).toBe("hovered")
    fireEvent.mouseLeave(box)
    expect(box.textContent).toBe("idle")
  })
})

describe("useMediaQuery", () => {
  const original = window.matchMedia
  afterEach(() => {
    window.matchMedia = original
  })

  function mockMatchMedia(initial: boolean) {
    let matches = initial
    const listeners = new Set<() => void>()
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      get matches() {
        return matches
      },
      media: query,
      addEventListener: (_: string, cb: () => void) => listeners.add(cb),
      removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
    })) as unknown as typeof window.matchMedia
    return (value: boolean) => {
      matches = value
      listeners.forEach((l) => l())
    }
  }

  it("returns the current match and reacts to changes", () => {
    const set = mockMatchMedia(false)
    const { result } = renderHook(() => useMediaQuery("(min-width: 768px)"))
    expect(result.current).toBe(false)
    act(() => set(true))
    expect(result.current).toBe(true)
  })

  it("falls back to defaultValue when matchMedia is unavailable", () => {
    // @ts-expect-error simulating an environment without matchMedia
    window.matchMedia = undefined
    const { result } = renderHook(() => useMediaQuery("(min-width: 1px)", true))
    expect(result.current).toBe(true)
  })
})

describe("useWindowSize", () => {
  it("reads the viewport and updates on resize", () => {
    window.innerWidth = 800
    window.innerHeight = 600
    const { result } = renderHook(() => useWindowSize())
    expect(result.current).toEqual({ width: 800, height: 600 })
    act(() => {
      window.innerWidth = 400
      window.dispatchEvent(new Event("resize"))
    })
    expect(result.current.width).toBe(400)
  })
})

describe("useOnlineStatus", () => {
  it("follows online/offline events", () => {
    const spy = vi.spyOn(navigator, "onLine", "get").mockReturnValue(true)
    const { result } = renderHook(() => useOnlineStatus())
    expect(result.current).toBe(true)
    act(() => {
      spy.mockReturnValue(false)
      window.dispatchEvent(new Event("offline"))
    })
    expect(result.current).toBe(false)
    act(() => {
      spy.mockReturnValue(true)
      window.dispatchEvent(new Event("online"))
    })
    expect(result.current).toBe(true)
    spy.mockRestore()
  })
})

describe("usePageVisibility", () => {
  it("follows visibilitychange", () => {
    let state: DocumentVisibilityState = "visible"
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: () => state,
    })
    const { result } = renderHook(() => usePageVisibility())
    expect(result.current).toBe(true)
    act(() => {
      state = "hidden"
      document.dispatchEvent(new Event("visibilitychange"))
    })
    expect(result.current).toBe(false)
    // @ts-expect-error remove the override so jsdom's default getter is used again
    delete document.visibilityState
  })
})

describe("useDocumentTitle", () => {
  it("sets the title and optionally restores it", () => {
    document.title = "Original"
    const { rerender, unmount } = renderHook(
      ({ t }) => useDocumentTitle(t, true),
      {
        initialProps: { t: "First" },
      },
    )
    expect(document.title).toBe("First")
    rerender({ t: "Second" })
    expect(document.title).toBe("Second")
    unmount()
    expect(document.title).toBe("Original")
  })
})

describe("useScrollLock", () => {
  it("locks body scroll and restores it", () => {
    document.body.style.overflow = "auto"
    const { unmount } = renderHook(() => useScrollLock())
    expect(document.body.style.overflow).toBe("hidden")
    unmount()
    expect(document.body.style.overflow).toBe("auto")
  })

  it("does nothing when not locked", () => {
    document.body.style.overflow = ""
    renderHook(() => useScrollLock(false))
    expect(document.body.style.overflow).toBe("")
  })
})
