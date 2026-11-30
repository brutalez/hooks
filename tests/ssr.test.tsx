// @vitest-environment node
import { renderToString } from "react-dom/server"
import {
  useDocumentTitle,
  useHover,
  useIntersectionObserver,
  useLocalStorage,
  useMediaQuery,
  useOnlineStatus,
  usePageVisibility,
  useResizeObserver,
  useScrollLock,
  useSessionStorage,
  useWindowSize,
  useCopyToClipboard,
  useIdle,
} from "../src"

describe("server-side rendering (no window/document)", () => {
  it("renders every browser-touching hook without crashing", () => {
    function App() {
      const [local] = useLocalStorage("a", "local-default")
      const [session] = useSessionStorage("b", "session-default")
      const wide = useMediaQuery("(min-width: 1px)", true)
      const { width } = useWindowSize({ width: 1024, height: 768 })
      const online = useOnlineStatus()
      const visible = usePageVisibility()
      const [hoverRef] = useHover()
      const io = useIntersectionObserver()
      const ro = useResizeObserver()
      const [copied] = useCopyToClipboard()
      const idle = useIdle()
      useDocumentTitle("x")
      useScrollLock()
      void hoverRef
      return (
        <p>
          {[
            local,
            session,
            wide,
            width,
            online,
            visible,
            io.isIntersecting,
            ro.width,
            copied,
            idle,
          ].join("|")}
        </p>
      )
    }

    expect(typeof window).toBe("undefined")
    const html = renderToString(<App />)
    expect(html).toContain(
      "local-default|session-default|true|1024|true|true|false||",
    )
  })
})
