import { act, renderHook } from "@testing-library/react"
import { useLocalStorage, useSessionStorage } from "../src"

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
})

describe("useLocalStorage", () => {
  it("returns the initial value when nothing is stored", () => {
    const { result } = renderHook(() => useLocalStorage("k", "init"))
    expect(result.current[0]).toBe("init")
  })

  it("supports a lazy initial value", () => {
    const init = vi.fn(() => 10)
    const { result, rerender } = renderHook(() => useLocalStorage("k", init))
    rerender()
    expect(result.current[0]).toBe(10)
    expect(init).toHaveBeenCalledTimes(1)
  })

  it("persists values as JSON", () => {
    const { result } = renderHook(() => useLocalStorage("k", { n: 1 }))
    act(() => result.current[1]({ n: 2 }))
    expect(result.current[0]).toEqual({ n: 2 })
    expect(localStorage.getItem("k")).toBe('{"n":2}')
  })

  it("supports functional updates", () => {
    const { result } = renderHook(() => useLocalStorage("count", 0))
    act(() => result.current[1]((c) => c + 1))
    act(() => result.current[1]((c) => c + 1))
    expect(result.current[0]).toBe(2)
  })

  it("reads an existing stored value", () => {
    localStorage.setItem("k", JSON.stringify("saved"))
    const { result } = renderHook(() => useLocalStorage("k", "init"))
    expect(result.current[0]).toBe("saved")
  })

  it("falls back to the initial value on invalid JSON", () => {
    localStorage.setItem("k", "{oops")
    const { result } = renderHook(() => useLocalStorage("k", "fallback"))
    expect(result.current[0]).toBe("fallback")
  })

  it("removes the key and goes back to the initial value", () => {
    const { result } = renderHook(() => useLocalStorage("k", "init"))
    act(() => result.current[1]("changed"))
    act(() => result.current[2]())
    expect(localStorage.getItem("k")).toBeNull()
    expect(result.current[0]).toBe("init")
  })

  it("keeps two hooks with the same key in sync", () => {
    const a = renderHook(() => useLocalStorage("shared", 0))
    const b = renderHook(() => useLocalStorage("shared", 0))
    act(() => a.result.current[1](7))
    expect(b.result.current[0]).toBe(7)
  })

  it("reacts to the cross-tab `storage` event", () => {
    const { result } = renderHook(() => useLocalStorage("tab", "a"))
    act(() => {
      localStorage.setItem("tab", JSON.stringify("b"))
      window.dispatchEvent(new StorageEvent("storage", { key: "tab" }))
    })
    expect(result.current[0]).toBe("b")
  })
})

describe("useSessionStorage", () => {
  it("writes to sessionStorage, not localStorage", () => {
    const { result } = renderHook(() => useSessionStorage("s", "x"))
    act(() => result.current[1]("y"))
    expect(result.current[0]).toBe("y")
    expect(sessionStorage.getItem("s")).toBe('"y"')
    expect(localStorage.getItem("s")).toBeNull()
  })
})
