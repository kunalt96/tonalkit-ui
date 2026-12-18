# TonalKit UI Review Reference Checklist

Use this reference alongside `SKILL.md` when reviewing components in `packages/react/` and docs in `docs/`.

## Existing Repo Helpers (Do Not Reinvent)

Before approving new utility code, verify the author reused existing helpers:

| Need | Existing Helper | Location |
| --- | --- | --- |
| Controlled / uncontrolled state | `useControllableState` | `packages/react/src/hooks/useControllableState.ts` |
| Class name joining | `cx` | `packages/react/src/utils/cx.ts` |
| Ref merging | `mergeRefs` | `packages/react/src/utils/refs.ts` |
| Color role classes (`--tk-c`) | `colorClass`, `ColorRole` | `packages/react/src/utils/colors.ts` |
| Portals | `Portal` | `packages/react/src/utils/Portal.tsx` |
| Mount/exit animations | `usePresence` | `packages/react/src/hooks/usePresence.ts` |
| Modal focus trapping | `useFocusTrap` | `packages/react/src/hooks/useFocusTrap.ts` |
| Body scroll locking | `useScrollLock` | `packages/react/src/hooks/useScrollLock.ts` |
| Floating positioning | `useFloating` | `packages/react/src/hooks/useFloating.ts` |
| Height collapse animation | `Collapse` | `packages/react/src/components/Collapse/Collapse.tsx` |

## Common AI Anti-Patterns (Good vs. Bad)

### 1. Syncing Props to State via `useEffect`
- **Bad:**
  ```tsx
  const [val, setVal] = useState(props.value);
  useEffect(() => { setVal(props.value); }, [props.value]);
  ```
- **Good:** Use `useControllableState({ value: props.value, defaultValue: props.defaultValue, onChange: props.onChange })`.

### 2. Hardcoded Colors / Radii / Z-Index in CSS
- **Bad:** `background: #f5f5f5; border-radius: 12px; z-index: 999;`
- **Good:** `background: var(--tk-color-surface-container); border-radius: var(--tk-radius-md); z-index: var(--tk-z-modal, 300);`

### 3. Unguarded SSR Globals
- **Bad:** `const isMac = navigator.platform.includes('Mac');` at module top-level or render body.
- **Good:** Read `window`/`navigator`/`document` inside `useEffect` or event handlers, or guard with `typeof window !== 'undefined'`.

### 4. Uncleaned Drag / Resize Listeners
- **Bad:** Adding `document.addEventListener('mousemove', ...)` without removing on `mouseup` AND on component unmount if drag is active.
- **Good:** Track active cleanup or remove listeners reliably in both `mouseup` and `useEffect` cleanup.

### 5. Virtualized ARIA Indices
- When virtualizing rows/columns, DOM children are only a slice of the dataset:
  - Set `aria-rowcount={totalRows}` on `role="grid"`.
  - Set `aria-rowindex={actualRowIndex + 1}` (1-based) on each rendered `role="row"` so screen readers announce the true position.
