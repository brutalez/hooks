# @brutalez/hooks

Small, SSR-safe, tree-shakeable React hooks. **One install, everything included.**

```bash
npm i @brutalez/hooks
```

```tsx
// Import everything from the root
import { useDebounce, useLocalStorage } from "@brutalez/hooks"

// Import from specific categories
import { useToggle } from "@brutalez/hooks/state"
import { useDebounce } from "@brutalez/hooks/timing"
import { useUnmount } from "@brutalez/hooks/lifecycle"
import { useMediaQuery } from "@brutalez/hooks/browser"
```

- React `>=18` (peer dependency)
- ESM + CJS + TypeScript types
- `"sideEffects": false` — you only bundle the hooks you import
- Safe on the server (Next.js, Remix): no `window`/`document` access during render
- `"use client"` banner included for React Server Components

## All hooks (32)

## Importing

You can import hooks from the package root or directly from their respective categories.

| Import path                 | Category      |
| --------------------------- | ------------- |
| `@brutalez/hooks`           | All hooks     |
| `@brutalez/hooks/state`     | State         |
| `@brutalez/hooks/timing`    | Timing        |
| `@brutalez/hooks/lifecycle` | Lifecycle     |
| `@brutalez/hooks/browser`   | Browser & DOM |

Both root-level and categorized imports are supported.

### State

| Hook                              | What it does                                             |
| --------------------------------- | -------------------------------------------------------- |
| `useToggle(initial?)`             | `[value, toggle, set]` boolean helper                    |
| `useCounter(initial?)`            | `{ count, increment, decrement, reset, set }`            |
| `useSet(initial?)`                | Immutable `Set` with `add/remove/toggle/clear/reset/has` |
| `useMap(initial?)`                | Immutable `Map` with `set/get/remove/clear/reset/has`    |
| `usePrevious(value)`              | Value from the previous render                           |
| `useLatest(value)`                | Ref that always holds the newest value                   |
| `useLocalStorage(key, initial)`   | `[value, set, remove]`, synced across hooks and tabs     |
| `useSessionStorage(key, initial)` | Same, for `sessionStorage`                               |

### Timing

| Hook                                | What it does                               |
| ----------------------------------- | ------------------------------------------ |
| `useDebounce(value, delay?)`        | Debounced value                            |
| `useDebouncedCallback(fn, delay?)`  | Debounced function with `.cancel()`        |
| `useThrottle(value, interval?)`     | Throttled value                            |
| `useInterval(fn, delay \| null)`    | Declarative `setInterval` (null = paused)  |
| `useTimeout(fn, delay \| null)`     | Declarative `setTimeout`                   |
| `useCountdown(seconds, autoStart?)` | `{ count, isRunning, start, stop, reset }` |
| `useIdle(timeout?, events?)`        | `true` after no user activity              |

### Lifecycle

| Hook                        | What it does                                       |
| --------------------------- | -------------------------------------------------- |
| `useIsMounted()`            | `() => boolean` mounted check                      |
| `useUnmount(fn)`            | Run `fn` on unmount                                |
| `useUpdateEffect(fn, deps)` | `useEffect` that skips the first render            |
| `useIsomorphicLayoutEffect` | `useLayoutEffect` on client, `useEffect` on server |

### Browser & DOM

| Hook                                       | What it does                                  |
| ------------------------------------------ | --------------------------------------------- |
| `useEventListener(type, handler, target?)` | Window/document/element listener with cleanup |
| `useOnClickOutside(ref, handler)`          | Detect clicks outside an element              |
| `useKeyPress(key)`                         | `true` while a key is held                    |
| `useHover()`                               | `[ref, isHovered]`                            |
| `useMediaQuery(query, default?)`           | Track a CSS media query                       |
| `useWindowSize(initial?)`                  | `{ width, height }`                           |
| `useOnlineStatus()`                        | Online/offline                                |
| `usePageVisibility()`                      | Tab visible/hidden                            |
| `useDocumentTitle(title, restore?)`        | Set `document.title`                          |
| `useScrollLock(locked?)`                   | Lock body scroll (modals)                     |
| `useCopyToClipboard()`                     | `[copied, copy]` with legacy fallback         |
| `useIntersectionObserver(opts?)`           | `{ ref, entry, isIntersecting }`              |
| `useResizeObserver()`                      | `{ ref, width, height }`                      |

## Project structure

```
src/
├── index.ts          re-exports everything
├── state/            useToggle, useCounter, useSet, useMap, usePrevious, useLatest, useLocalStorage, useSessionStorage
├── timing/           useDebounce, useDebouncedCallback, useThrottle, useInterval, useTimeout, useCountdown, useIdle
├── lifecycle/        useIsMounted, useUnmount, useUpdateEffect, useIsomorphicLayoutEffect
└── browser/          useEventListener, useOnClickOutside, useKeyPress, useHover, useMediaQuery,
                      useWindowSize, useOnlineStatus, usePageVisibility, useDocumentTitle,
                      useScrollLock, useCopyToClipboard, useIntersectionObserver, useResizeObserver
tests/                tests grouped by theme (+ an SSR test)
```

Each category is available as a public subpath import. The package root remains available and re-exports all hooks.

## Examples

```tsx
// Search box that only fires after the user stops typing
const [query, setQuery] = useState("")
const debounced = useDebounce(query, 300)

// Persistent theme, no hydration mismatch
const [theme, setTheme] = useLocalStorage<"light" | "dark">("theme", "light")

// Responsive logic
const isDesktop = useMediaQuery("(min-width: 1024px)")

// Close a dropdown on outside click
const ref = useRef<HTMLDivElement>(null)
useOnClickOutside(ref, () => setOpen(false))

// Lazy-load when visible
const { ref: sentinel, isIntersecting } = useIntersectionObserver({
  freezeOnceVisible: true,
})
;<div ref={sentinel}>{isIntersecting && <HeavyThing />}</div>
```

## Development

```bash
npm install
npm test          # vitest (jsdom) — includes an SSR test in a node environment
npm run typecheck
npm run build     # tsup → dist/ (esm, cjs, d.ts)
```

Built by [@alimnfl](https://alimnfl.com)
