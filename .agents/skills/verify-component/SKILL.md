---
name: verify-component
description: >-
  Run an iterative verification and bug-hunting harness loop on a specific UI component.
  Use when the user asks to verify, test, QA, find bugs in, or suggest improvements for a
  component (e.g., DataGrid, CommandPalette, TreeView, Rating). Combines deterministic
  harness checks, adversarial edge-case auditing, and a bounded verify-fix-reverify loop.
---

# Component Verification & Bug-Hunting Loop

Run a structured **harness + iterative loop** against a target component (e.g. `DataGrid`, `CommandPalette`, `TreeView`, `Rating`) to confirm everything works as expected, uncover hidden bugs, and propose concrete improvements.

## Harness & Loop Architecture

This skill uses **harness engineering** (deterministic, repeatable checks in `scripts/run-harness.mjs`) inside a **bounded QA loop**:

```text
[1. Locate & Baseline] -> [2. Run Deterministic Harness] -> [3. Live Browser Visual & Interactive QA]
                                  ^                                        |
                                  |                                        v
                                  +--- (if fixes applied: re-verify) <- [4. Adversarial Code & Edge Loop]
                                                                           |
                                                                           v
                                                          [5. Structured Bug & Visual Report]
```

---

## Step 1: Locate Component Artifacts

Given `<ComponentName>` (from the user's request):
1. Locate its source and styles under `packages/react/src/components/<ComponentName>/`.
2. Locate its public exports in `packages/react/src/index.ts`.
3. Locate its documentation entry in `docs/src/content/*.ts`.

---

## Step 2: Run the Deterministic Harness

Execute the component harness script:
```bash
node .agents/skills/verify-component/scripts/run-harness.mjs <ComponentName>
```

The harness deterministically verifies:
1. **Source & Export Parity:** `.tsx` / `.css` exist and `<ComponentName>` is exported from `packages/react/src/index.ts`.
2. **Docs Coverage & `sucrase` Compilation:** Finds the component's `DocPage` in `docs/src/content/*.ts` and compiles **every** live example with `sucrase` + `new Function` (catching runtime doc failures like `??` / `?.` helper injection).
3. **Static Bug & Hygiene Scan:** Checks for unguarded SSR globals (`window`/`document`/`navigator`), missing listener/observer cleanup, empty `catch` blocks, `any` types, and hardcoded hex colors in component CSS.
4. **Full Workspace Gate:** Run `npm run verify` (`tsc --noEmit`, `tsup` ESM/CJS/DTS build, `build-css.mjs`, and `tonalkit-docs` Vite build).

---

## Step 3: Live Browser Visual & Interactive QA

When verifying UI behavior, layout, or visual polish, launch the docs site and inspect the live rendered component using the **`browser`** subagent:

1. **Ensure library is built & start the docs server:**
   - First ensure `packages/react/dist` is up to date (`npm run build` or `npm run verify` from Step 2).
   - Start the docs dev server as a daemon:
     `run_command(CommandLine="npm run dev:docs", IsDaemon=true, WaitMsBeforeAsync=3000)`
     (Default URL: `http://localhost:5173`).
2. **Delegate live inspection to the `browser` subagent:**
   *(Prerequisite: Google Chrome must be running with remote debugging enabled at `chrome://inspect/#remote-debugging` so `chrome_devtools` MCP can connect via `DevToolsActivePort`.)*
   Call `invoke_subagent(TypeName="browser", Role="Visual QA Tester", Prompt=...)` instructing it to:
   - Navigate to `http://localhost:5173/#/components/<slug>` (the component's `slug` from `docs/src/content/*.ts`, e.g., `data-grid`, `command-palette`, `tree-view`, `rating`).
   - Check the browser console and DOM for any runtime errors or `.docs-error` boxes in live examples.
   - **Interact with every live example** on the page (click buttons, toggle states, sort columns, expand/collapse groups, type in inputs/filters, open/close modals/palettes, test keyboard shortcuts).
   - **Visual & theme audit:** Switch between `blue` (light) and `dark` themes using the header theme chips, and check desktop + narrow/mobile widths for overflow, clipping, alignment, contrast, and spacing issues.
   - Return specific visual, layout, and functional bugs plus UX improvement suggestions.
3. **Clean up:** When finished with the QA loop, stop the daemon dev server via `manage_task(Action="kill", TaskId=...)`.

---

## Step 4: Iterative Bug-Hunting & Edge-Case Loop

Run up to **3 audit/fix iterations** (stop early once all gates pass and no new issues are found):

### Pass A — State & Data Edge Cases (see `references/edge-case-matrix.md`)
Read the component implementation and trace:
- **Controlled vs. uncontrolled:** Does `useControllableState` handle `undefined` vs `0` vs `''` vs `[]`?
- **Empty / Loading / Error / Filtered states:** What happens with `[]`, `null`, or rapid prop changes?
- **Async race conditions:** Do `fetch` / `dataSource` effects guard against out-of-order responses and unmount?
- **Math & boundaries:** Off-by-one errors in pagination, virtualization `slice`/`overscan`, `clamp`, or keyboard index wrapping.

### Pass B — Accessibility, Events & Cleanup
- **ARIA & Keyboard:** Verify roles, `aria-*` states, focus trapping/restoration, and keyboard navigation (`Arrow*`, `Home`, `End`, `Enter`, `Escape`).
- **Cleanup on unmount:** Every `document.addEventListener`, `ResizeObserver`, `setTimeout`, or `URL.createObjectURL` has a reliable cleanup path.
- **Reduced motion & RTL:** Check `prefers-reduced-motion: reduce` and logical CSS properties (`padding-inline-start`, `inset-inline-end`).

### Pass C — Fix & Re-Verify (when fixing is requested)
- If the user asked to **only report** bugs/suggestions: do **not** edit source files; document every finding clearly.
- If fixing issues: apply minimal, local fixes, then **re-run** both `scripts/run-harness.mjs <ComponentName>` and `npm run verify` before finishing. Never claim a fix works without re-running the harness.

---

## Step 5: Output Format

Present findings in this exact structure:

### 1. Harness & Visual Summary
- **Component:** `<ComponentName>` (`#/components/<slug>`)
- **Harness Result:** `PASS` | `FAIL` (`scripts/run-harness.mjs` + `npm run verify`)
- **Docs Examples Compiled:** `<count>` examples checked
- **Browser Visual & Interactive QA:** `PASS` | `ISSUES FOUND` | `SKIPPED` (themes & interactions tested)

### 2. Bugs Found (Severity-Ordered)
Use `Blocker` / `Major` / `Minor` with exact `file:line`, reproduction/cause, and fix:
- **[Severity]** `path/to/file.tsx:123` — Short description
  - **Cause:** Why it breaks or misbehaves.
  - **Fix:** Concrete code change.

### 3. Suggested Improvements
Concrete, prioritized enhancements (DX, performance, accessibility, or missing edge-case support) observed from reading the component.
