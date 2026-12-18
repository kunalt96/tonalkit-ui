---
name: review-code
description: >-
  Audit AI-generated code, git diffs, pull requests, and new UI components before commit or merge.
  Use when asked to review code, audit a PR/diff, run a pre-commit check on new components,
  or verify type safety, React patterns, Material Design 3 token hygiene, accessibility, and build gates.
---

# AI-Generated Code Review

Perform a strict, evidence-backed code review tailored for React / TypeScript UI libraries (including Material Design 3 design systems like TonalKit). Never rubber-stamp code or report "looks good" without running verification gates and inspecting edge cases.

## Review Workflow

1. **Collect Scope:** Identify changed or target files (`git status`, `git diff`, or user-specified files). Read the full diff and surrounding context.
2. **Run Verification Gates First:** Execute actual checks (typecheck, build, lint, tests) before concluding. You can run `scripts/precheck.sh` or `npm run verify`.
3. **Audit Against Checklists:** Inspect every changed file against the **AI-Specific Failure Checklist** and **Accessibility & Library Hygiene** sections below (see `references/checklist.md` for repo-specific examples).
4. **Report Using Strict Output Format:** Group findings by severity (`Blocker`, `Major`, `Minor`, `Nit`) with exact file paths, line numbers, why it fails, and concrete fix directions.

---

## 1. AI-Specific Failure Checklist

Check specifically for common LLM failure modes:

- **Hallucinated or Bloated Dependencies**
  - Unused imports, dead variables, or unrequested npm packages added to `package.json`.
  - Reinvented utilities that already exist in the repo (e.g., reimplementing `useControllableState`, `cx`, `mergeRefs`, `Portal`, `usePresence`, `useFocusTrap`, `useScrollLock`, `colorClass`).
- **Fake or Weak Type Safety**
  - `any`, `unknown as Foo`, broad `as never` / `as unknown as ...` casts, or non-null assertions (`!`) hiding potential `undefined`/`null`.
  - Mismatched generic parameters (`forwardRef` dropping generics) or missing exported prop/context types in `src/index.ts`.
- **Stale or Over-Engineered React Patterns**
  - Unnecessary `useEffect` syncing derived state (compute during render or with `useMemo` instead).
  - Missing or dishonest `useEffect` / `useMemo` / `useCallback` dependency arrays, or `eslint-disable` comments masking stale closures.
  - Inline objects/functions recreated on every render inside virtualized loops or large lists, breaking memoization.
  - Missing cleanup in `useEffect` for `ResizeObserver`, `IntersectionObserver`, `MutationObserver`, `scroll`/`keydown`/`mousemove` listeners, or timers.
- **Happy-Path-Only Logic**
  - Missing **empty**, **loading**, **no-results** (post-filter), and **error** states.
  - Off-by-one errors in pagination (`0`-based vs `1`-based), virtualization `slice`/`overscan` math, or `Math.ceil`/`Math.floor` range bounds.
  - Hardcoded CSS colors, spacing, radii, shadows, or z-index values instead of theme tokens (`--tk-color-*`, `--tk-radius-*`, `--tk-elevation-*`, `--tk-z-*`).
- **Silent Error Swallowing & Leftovers**
  - Empty `catch {}` blocks or `.catch(() => {})` that hide failures.
  - Placeholder `TODO`, `FIXME`, `console.log`, or mocked/hardcoded data left in library code.

---

## 2. Accessibility & Library Hygiene

- **Explicit ARIA Attributes**
  - Interactive widgets must use correct WAI-ARIA roles and states (`role="dialog"` + `aria-modal`, `role="tree"` / `treeitem` / `group`, `role="slider"` / `combobox` / `listbox`).
  - Virtualized grids/tables must expose `role="grid"`, `aria-rowcount`, `aria-colcount`, `aria-rowindex`, `aria-colindex`, and `aria-sort` where applicable.
  - Full keyboard navigation (Arrow keys, `Home`/`End`, `Enter`/`Space`, `Escape`) and roving `tabIndex` where appropriate.
  - Respect `prefers-reduced-motion: reduce` for animations/transitions.
- **Bundle, Export & SSR Hygiene**
  - Tree-shakeability: no top-level side effects (keep `sideEffects` limited to `["**/*.css"]`), clean ESM + CJS + `.d.ts` exports in `src/index.ts`.
  - SSR safety: guard any direct `window`, `document`, `navigator`, or `localStorage` access outside `useEffect` or event handlers.
  - Docs live-example safety (if using `sucrase` single-file JSX transform): avoid `??` or `?.` in live doc snippets where helper injection breaks `new Function` wrapping.

---

## 3. Testing & Verification Gates

Never approve or say "looks good" without observed tool output:

1. **Run Actual Commands:** Run `npm run verify` (typecheck + library build + docs typecheck + docs build) and any unit/component tests. Report exact command results.
2. **Verify Test Quality:** Confirm tests assert real user-observable behavior (clicks, keyboard navigation, ARIA states, callbacks) rather than shallow snapshots or "renders without crashing".
3. **Edge-Case Audit:** Explicitly check behavior for:
   - **Zero items** (empty vs filtered no-results)
   - **Large datasets** (virtualization math, O(n²) loops in render)
   - **Rapid scrolling / async races** (stale request sequence guards)
   - **Controlled vs. uncontrolled state** (`value` + `onChange` vs `defaultValue`)
   - **Cleanup on unmount** (event listeners, observers, timers, object URLs)

---

## 4. Strict Output Format & Severity Levels

Present every review using this exact structure:

### Summary
- **Verdict:** `APPROVE` | `REQUEST CHANGES` | `BLOCKED`
- **Verification Gates Run:** `<command>` → `<pass/fail + key metrics>`

### Findings

Group findings in this exact severity order (omit empty levels):

- **`[Blocker]`** — Breaks build/types, causes runtime crashes, security/data-loss bugs, severe a11y failure, or SSR crash. Must fix before merge.
- **`[Major]`** — Logic/edge-case bug, stale closure, missing cleanup, missing loading/empty/error state, or broken controlled/uncontrolled contract.
- **`[Minor]`** — Weak types (`any`/unsafe cast), hardcoded CSS instead of `--tk-*` tokens, duplicated repo helper, or missing docs/exports.
- **`[Nit]`** — Small naming, readability, or polish suggestion.

Format every finding as:

```markdown
- **[Severity]** `path/to/file.tsx:42-48` — Short title
  - **Why it fails:** Concrete explanation of the bug, edge case, or violation.
  - **Fix direction:** Specific, actionable change to resolve it.
```

If no issues are found after running all gates, explicitly list the checks run and edge cases verified.
