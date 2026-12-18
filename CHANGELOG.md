# Changelog

All notable changes to `@kuntiwar/tonalkit` and the documentation site are documented in this file.

## 1.3.0

Material Design 3 **DataGrid** component, documentation, and README overhaul.

- **DataGrid (`@kuntiwar/tonalkit`)**:
  - Typed column definitions (`DataGridColumn<T>`), custom cell/header/group/summary slots (`DataGridSlots<T>`), and client or server-side modes.
  - Single-column and multi-column sorting (`Shift+Click` with priority badges).
  - Single and multi-row selection with M3 `Checkbox` controls (indeterminate select-all) and optional row-click selection.
  - Fixed-height row virtualization (`virtualized`, `rowHeight`, `overscan`, `estimateRowHeight`, `onEndReached` infinite scroll) and built-in pagination footer.
  - Built-in M3 states for Loading (`ProgressBar` + `Skeleton` rows), Empty, No Results, and Error (with retry).
  - Grid-managed `dataSource` (`fetchRows` + lazy `fetchGroupChildren` for nested n-level server groups).
  - Column operations: drag-to-resize handles (`resizable`), column visibility toggle menu (`showColumnMenu`), and pinned left/right sticky columns (`pinned`).
  - Nested n-level row grouping (`groupBy`), sticky group headers (`stickyGroupHeaders`), and aggregation summary footer (`showSummaryFooter`, `aggregate`, `renderSummary`).
  - Toolbar utilities: quick search filter (`showQuickFilter`), CSV export (`showExport`), density toggle (`showDensityToggle`), and expandable master-detail rows (`renderRowDetail`).
- **Docs**: Added full `DataGrid` documentation with 7 live interactive examples and API reference tables for `DataGrid<T>`, `DataGridColumn<T>`, `DataGridDataSource<T>`, and `DataGridSlots<T>`.
- **README**: Updated root `README.md` and `packages/react/README.md` with badges, component catalog, SSR setup, and OIDC release instructions.

## 1.2.0

**CommandPalette** component for VS Code-style quick navigation and workflow execution.

- **CommandPalette (`@kuntiwar/tonalkit`)**:
  - Global keyboard shortcut (`⌘K` / `Ctrl+K` via `shortcut="mod+k"`) and optional UI `trigger` prop.
  - Ranked fuzzy/subsequence search across `label`, `description`, `group`, and `keywords`.
  - Nested sub-commands with breadcrumb drill-down (`Backspace` / `Esc` to go back) and `href` route navigation.
- **Docs**: Added `CommandPalette` documentation with live examples (shortcut/button trigger, page navigation, nested workflows, custom shortcut/size).

## 1.1.0

**TreeView** and **Rating** components.

- **TreeView (`@kuntiwar/tonalkit`)**:
  - Generic recursive tree (`TreeView<T>`, `TreeItem<T>`) for nested lists and VS Code-style file explorer sidebars (`variant="compact"`, `showLines`, `showDefaultIcons`, custom `icon`/`expandedIcon`, `renderLabel`, and WAI-ARIA keyboard navigation).
- **Rating (`@kuntiwar/tonalkit`)**:
  - Configurable scale (`max`), half-step `precision`, 3 built-in icon presets (`star`, `heart`, `thumb`), custom `icon`/`emptyIcon` or render function, and hover/click pop animations.
- **Icon (`@kuntiwar/tonalkit`)**: Added built-in `thumb-up` icon.
- **Docs**: Added `TreeView` and `Rating` documentation pages with live examples and API tables.

## 1.0.2

Documentation & developer experience improvements.

- **Docs**: Added the `Contributing` page and updated documentation styling.
- **Packages**: Added `dev` watch script (`tsup --watch`) for `@kuntiwar/tonalkit`.

## 1.0.1

Package rename and CI/CD release pipeline updates.

- **Packages**: Renamed package to scoped `@kuntiwar/tonalkit` and updated all workspace scripts, docs imports, and README references.
- **CI/CD**: Updated `.github/workflows/release.yml` for npm OIDC Trusted Publishing.

## 1.0.0

First stable release.

- **Theming**: `ThemeProvider`, `useTheme`, `createTheme`, `themeToCssVars`, `themeToCss`; three built-in themes (`blue`, `pink`, `dark`); pure-TypeScript `@kuntiwar/tonalkit/theme` entry (no React/DOM) for future React Native reuse.
- **Layout**: `Container`, `Grid` / `Col`, `Stack`, breakpoint hooks (`useBreakpoint`, `useBreakpointUp`, `useMediaQuery`).
- **Components**: Accordion, Alert, Avatar (+ AvatarGroup), Badge, Breadcrumb, Button, Calendar (single + range), Card, Checkbox, Chip, Collapse, ContextMenu (double right-click), Dialog, Divider, FileUpload, Icon, Input, InputTags, Loader / Spinner, Modal, Navbar, Pagination (+ `usePagination`), Panel, Popover, ProgressBar / ProgressCircle, Radio / RadioGroup, Sidebar (permanent, rail, drawer), Skeleton, Stepper, Tabs, Textarea, Toast (`ToastProvider`, `useToast`), Tooltip.
- **Docs**: Documentation site with live, editable examples and API tables for every component.
