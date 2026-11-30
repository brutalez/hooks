import { act, renderHook } from "@testing-library/react"
import {
  useCountdown,
  useDebouncedCallback,
  useDebounce,
  useIdle,
  useInterval,
  useThrottle,
  useTimeout,
} from "../src"

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe("useDebounce", () => {
  it("updates only after the delay with no changes", () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), {
      initialProps: { v: "a" },
    })
    rerender({ v: "b" })
    act(() => void vi.advanceTimersByTime(299))
    expect(result.current).toBe("a")
    act(() => void vi.advanceTimersByTime(1))
    expect(result.current).toBe("b")
  })

  it("restarts the timer on every change", () => {
    const { result, rerender } = renderHook(({ v }) => useDebounce(v, 300), {
      initialProps: { v: 1 },
    })
    rerender({ v: 2 })
    act(() => void vi.advanceTimersByTime(200))
    rerender({ v: 3 })
    act(() => void vi.advanceTimersByTime(200))
    expect(result.current).toBe(1)
    act(() => void vi.advanceTimersByTime(100))
    expect(result.current).toBe(3)
  })
})

describe("useDebouncedCallback", () => {
  it("fires once with the last arguments", () => {
    const fn = vi.fn()
    const { result } = renderHook(() => useDebouncedCallback(fn, 200))
    result.current("a")
    result.current("b")
    result.current("c")
    act(() => void vi.advanceTimersByTime(200))
    expect(fn).toHaveBeenCalledTimes(1)
    expect(fn).toHaveBeenCalledWith("c")
  })

  it("can be cancelled and is cancelled on unmount", () => {
    const fn = vi.fn()
    const { result, unmount } = renderHook(() => useDebouncedCallback(fn, 200))
    result.current("a")
    result.current.cancel()
    act(() => void vi.advanceTimersByTime(500))
    expect(fn).not.toHaveBeenCalled()

    result.current("b")
    unmount()
    act(() => void vi.advanceTimersByTime(500))
    expect(fn).not.toHaveBeenCalled()
  })

  it("calls the latest callback", () => {
    const first = vi.fn()
    const second = vi.fn()
    const { result, rerender } = renderHook(
      ({ fn }) => useDebouncedCallback(fn, 100),
      {
        initialProps: { fn: first },
      },
    )
    result.current()
    rerender({ fn: second })
    act(() => void vi.advanceTimersByTime(100))
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })
})

describe("useThrottle", () => {
  it("delays updates until the interval has passed", () => {
    const { result, rerender } = renderHook(({ v }) => useThrottle(v, 500), {
      initialProps: { v: "a" },
    })
    rerender({ v: "b" })
    expect(result.current).toBe("a")
    act(() => void vi.advanceTimersByTime(500))
    expect(result.current).toBe("b")
  })

  it("updates immediately when the interval already elapsed", () => {
    const { result, rerender } = renderHook(({ v }) => useThrottle(v, 500), {
      initialProps: { v: 1 },
    })
    act(() => void vi.advanceTimersByTime(1000))
    rerender({ v: 2 })
    expect(result.current).toBe(2)
  })
})

describe("useInterval", () => {
  it("ticks on every interval", () => {
    const cb = vi.fn()
    renderHook(() => useInterval(cb, 1000))
    act(() => void vi.advanceTimersByTime(3000))
    expect(cb).toHaveBeenCalledTimes(3)
  })

  it("is paused with null and cleans up on unmount", () => {
    const cb = vi.fn()
    const paused = renderHook(() => useInterval(cb, null))
    act(() => void vi.advanceTimersByTime(5000))
    expect(cb).not.toHaveBeenCalled()
    paused.unmount()

    const running = renderHook(() => useInterval(cb, 1000))
    running.unmount()
    act(() => void vi.advanceTimersByTime(5000))
    expect(cb).not.toHaveBeenCalled()
  })
})

describe("useTimeout", () => {
  it("fires once after the delay", () => {
    const cb = vi.fn()
    renderHook(() => useTimeout(cb, 1000))
    act(() => void vi.advanceTimersByTime(999))
    expect(cb).not.toHaveBeenCalled()
    act(() => void vi.advanceTimersByTime(1))
    expect(cb).toHaveBeenCalledTimes(1)
  })

  it("does nothing when delay is null", () => {
    const cb = vi.fn()
    renderHook(() => useTimeout(cb, null))
    act(() => void vi.advanceTimersByTime(10_000))
    expect(cb).not.toHaveBeenCalled()
  })
})

describe("useCountdown", () => {
  it("counts down to zero and stops", () => {
    const { result } = renderHook(() => useCountdown(3))
    expect(result.current.isRunning).toBe(false)
    act(() => result.current.start())
    act(() => void vi.advanceTimersByTime(1000))
    expect(result.current.count).toBe(2)
    act(() => void vi.advanceTimersByTime(2000))
    expect(result.current.count).toBe(0)
    expect(result.current.isRunning).toBe(false)
  })

  it("can stop and reset", () => {
    const { result } = renderHook(() => useCountdown(5, true))
    act(() => void vi.advanceTimersByTime(2000))
    expect(result.current.count).toBe(3)
    act(() => result.current.stop())
    act(() => void vi.advanceTimersByTime(3000))
    expect(result.current.count).toBe(3)
    act(() => result.current.reset())
    expect(result.current.count).toBe(5)
  })
})

describe("useIdle", () => {
  it("becomes idle after the timeout and active again on input", () => {
    const { result } = renderHook(() => useIdle(1000))
    expect(result.current).toBe(false)
    act(() => void vi.advanceTimersByTime(1000))
    expect(result.current).toBe(true)
    act(() => void window.dispatchEvent(new Event("mousemove")))
    expect(result.current).toBe(false)
  })
})
