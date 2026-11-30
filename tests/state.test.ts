import { act, renderHook } from "@testing-library/react"
import {
  useCounter,
  useLatest,
  useMap,
  usePrevious,
  useSet,
  useToggle,
} from "../src"

describe("useToggle", () => {
  it("toggles and sets explicitly", () => {
    const { result } = renderHook(() => useToggle())
    expect(result.current[0]).toBe(false)
    act(() => result.current[1]())
    expect(result.current[0]).toBe(true)
    act(() => result.current[2](false))
    expect(result.current[0]).toBe(false)
  })

  it("respects the initial value", () => {
    const { result } = renderHook(() => useToggle(true))
    expect(result.current[0]).toBe(true)
  })
})

describe("useCounter", () => {
  it("increments, decrements, sets and resets", () => {
    const { result } = renderHook(() => useCounter(5))
    act(() => result.current.increment())
    expect(result.current.count).toBe(6)
    act(() => result.current.decrement())
    act(() => result.current.decrement())
    expect(result.current.count).toBe(4)
    act(() => result.current.set(42))
    expect(result.current.count).toBe(42)
    act(() => result.current.reset())
    expect(result.current.count).toBe(5)
  })
})

describe("useSet", () => {
  it("adds, removes, toggles, clears and resets", () => {
    const { result } = renderHook(() => useSet([1, 2]))
    act(() => result.current.add(3))
    expect([...result.current.set]).toEqual([1, 2, 3])
    act(() => result.current.remove(1))
    expect(result.current.has(1)).toBe(false)
    act(() => result.current.toggle(2))
    expect(result.current.has(2)).toBe(false)
    act(() => result.current.toggle(2))
    expect(result.current.has(2)).toBe(true)
    act(() => result.current.clear())
    expect(result.current.set.size).toBe(0)
    act(() => result.current.reset())
    expect([...result.current.set]).toEqual([1, 2])
  })

  it("keeps the same Set instance when nothing changes", () => {
    const { result } = renderHook(() => useSet([1]))
    const before = result.current.set
    act(() => result.current.add(1))
    expect(result.current.set).toBe(before)
  })
})

describe("useMap", () => {
  it("sets, gets, removes, clears and resets", () => {
    const { result } = renderHook(() => useMap<string, number>([["a", 1]]))
    act(() => result.current.set("b", 2))
    expect(result.current.get("b")).toBe(2)
    act(() => result.current.remove("a"))
    expect(result.current.has("a")).toBe(false)
    act(() => result.current.clear())
    expect(result.current.map.size).toBe(0)
    act(() => result.current.reset())
    expect(result.current.get("a")).toBe(1)
  })
})

describe("usePrevious", () => {
  it("returns the previous render's value", () => {
    const { result, rerender } = renderHook(({ v }) => usePrevious(v), {
      initialProps: { v: 1 },
    })
    expect(result.current).toBeUndefined()
    rerender({ v: 2 })
    expect(result.current).toBe(1)
    rerender({ v: 3 })
    expect(result.current).toBe(2)
  })
})

describe("useLatest", () => {
  it("always holds the newest value", () => {
    const { result, rerender } = renderHook(({ v }) => useLatest(v), {
      initialProps: { v: "a" },
    })
    expect(result.current.current).toBe("a")
    rerender({ v: "b" })
    expect(result.current.current).toBe("b")
  })
})
