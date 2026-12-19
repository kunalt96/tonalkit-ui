# Component Edge-Case & Bug-Hunting Matrix

Use this matrix during Step 3 of the `verify-component` loop to catch subtle bugs that pass typechecking and basic builds.

## 1. State & Props
- **Controlled vs. Uncontrolled:** Switching between `value` + `onChange` and `defaultValue` works without React controlled-to-uncontrolled warnings.
- **Falsy values:** `0`, `""`, `false`, and `[]` are handled as valid values (never treated as missing via `||`).
- **Stale closures:** Event listeners (`keydown`, `mousemove`, `scroll`) read the latest callbacks/state via refs or updated dependencies.

## 2. Scale, Virtualization & Async
- **Zero items:** Empty `items` / `rows` renders an accessible empty state without dividing by zero (`0 / 0` -> `NaN` in pagination or progress math).
- **Large datasets:** Virtualized `startIdx` / `endIdx` / `overscan` clamps to `[0, count]` and does not allocate O(n²) work per scroll tick.
- **Async race conditions:** `dataSource` / async fetches guard against out-of-order resolution with a sequence counter or `AbortController` and ignore results after unmount.

## 3. DOM, Events & Cleanup
- **Drag / resize listeners:** `mousemove` / `mouseup` listeners attached to `document` are also cleaned up if the component unmounts mid-drag.
- **Object URLs & timers:** `URL.createObjectURL`, `setTimeout`, and `requestAnimationFrame` are revoked/cleared when no longer needed.
- **SSR safety:** No unguarded `window`, `document`, `navigator`, or `CSS.escape` calls during initial render.

## 4. Accessibility & CSS
- **Keyboard:** `Arrow*`, `Home`, `End`, `Enter`, `Space`, `Escape` behave consistently and respect `disabled` items.
- **Focus management:** Modals/drawers/palettes trap focus and restore focus to the trigger on close.
- **Tokens & motion:** All colors, radii, elevations, and transitions use `--tk-*` variables and respect `prefers-reduced-motion: reduce`.
