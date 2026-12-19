# @kuntiwar/tonalkit

Material Design 3 for React — a token-driven theme system, layout primitives, and 35+ accessible components with zero runtime CSS-in-JS.

[![npm version](https://img.shields.io/npm/v/%40kuntiwar%2Ftonalkit?color=0b6bcb)](https://www.npmjs.com/package/@kuntiwar/tonalkit)
[![npm downloads](https://img.shields.io/npm/dm/%40kuntiwar%2Ftonalkit)](https://www.npmjs.com/package/@kuntiwar/tonalkit)
[![license](https://img.shields.io/npm/l/%40kuntiwar%2Ftonalkit)](https://github.com/kunalt96/tonalkit-ui/blob/main/packages/react/LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-%3E%3D18-61dafb)](https://react.dev/)

**[Documentation & Live Examples](https://kunalt96.github.io/tonalkit-ui/)** · **[GitHub](https://github.com/kunalt96/tonalkit-ui)** · **[Report an Issue](https://github.com/kunalt96/tonalkit-ui/issues)**

---

## Why TonalKit?

- **Material Design 3 faithful** — Tonal surface containers, state layers, pill buttons, and the 15-role M3 type scale.
- **Zero runtime CSS-in-JS** — Ships a single CSS file wrapped in `@layer tonalkit`, so your own styles always win without specificity fights.
- **35+ production components** — Including `DataGrid` *(BETA)* (virtualization, n-level grouping, `dataSource`, sorting, pinning, CSV export), `ChatBot` *(BETA)*, `CommandPalette`, `TreeView`, `Rating`, `Calendar`, and `ContextMenu`.
- **Tree-shakeable & typed** — ESM + CJS builds with full `.d.ts` declarations, `ref` forwarding, and native HTML attribute pass-through.
- **SSR & Next.js App Router ready** — Marked `"use client"` with inline CSS variables on `ThemeProvider` for zero flash of unstyled content.

---

## Installation

```bash
npm install @kuntiwar/tonalkit
```

```bash
pnpm add @kuntiwar/tonalkit
```

```bash
yarn add @kuntiwar/tonalkit
```

**Peer dependencies:** `react >= 18` and `react-dom >= 18`.

---

## Quick Start

Import `@kuntiwar/tonalkit/styles.css` once at the root of your application, and wrap your app in `ThemeProvider`:

```tsx
import '@kuntiwar/tonalkit/styles.css';
import { ThemeProvider, ToastProvider, Button, Input } from '@kuntiwar/tonalkit';

export default function App() {
  return (
    <ThemeProvider theme="blue"> {/* "blue" | "pink" | "dark" | custom Theme */}
      <ToastProvider>
        <Input label="Email" />
        <Button>Save</Button>
      </ToastProvider>
    </ThemeProvider>
  );
}
```

### Next.js App Router

```tsx
// app/layout.tsx
import '@kuntiwar/tonalkit/styles.css';
import { ThemeProvider } from '@kuntiwar/tonalkit';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <ThemeProvider theme="blue">{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

---

## Theming & Design Tokens

Use a built-in theme (`blueTheme`, `pinkTheme`, `darkTheme`), switch at runtime with `useTheme()`, or create your own with `createTheme()`:

```tsx
import { createTheme, darkTheme, ThemeProvider, useTheme } from '@kuntiwar/tonalkit';

const brand = createTheme({
  name: 'brand',
  colors: { primary: '#7b1fa2', onPrimary: '#ffffff' },
});

const brandDark = createTheme(
  { name: 'brand-dark', colors: { primary: '#d0a5ff' } },
  darkTheme,
);

function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  return <button onClick={() => setTheme(theme.mode === 'dark' ? 'blue' : 'dark')}>Toggle</button>;
}

export function Root() {
  return (
    <ThemeProvider theme={brand}>
      <ThemeSwitcher />
    </ThemeProvider>
  );
}
```

All tokens (colours, typography, shape, elevation, motion, z-index, spacing) are exposed as CSS custom properties prefixed with `--tk-` (e.g. `var(--tk-color-primary)`, `var(--tk-radius-md)`, `var(--tk-type-body-medium)`).

### Framework-agnostic Theme Entry

Need tokens without React or the DOM (e.g., SSR stylesheets or React Native)? Import from `@kuntiwar/tonalkit/theme`:

```ts
import { createTheme, blueTheme, themeToCss } from '@kuntiwar/tonalkit/theme';
```

---

## Component Catalog

| Category | Components & Hooks |
| --- | --- |
| **Layout** | `Container`, `Grid`, `Col`, `Stack`, `useBreakpoint`, `useBreakpointUp`, `useMediaQuery` |
| **Buttons & Inputs** | `Button`, `Input`, `Textarea`, `InputTags`, `Checkbox`, `Radio`, `RadioGroup`, `Rating`, `Filter` *(BETA)*, `useFilterEngine` *(BETA)*, `FileUpload`, `Calendar` |
| **Data Display** | `DataGrid` *(BETA)*, `Avatar`, `AvatarGroup`, `Badge`, `Chip`, `Card`, `Divider`, `Skeleton`, `Panel`, `Accordion`, `Icon`, `Collapse` |
| **Feedback** | `Alert`, `ToastProvider`, `useToast`, `ProgressBar`, `ProgressCircle`, `Loader`, `Spinner` |
| **Navigation** | `Tabs`, `Breadcrumb`, `Pagination`, `usePagination`, `Stepper`, `Navbar`, `Sidebar`, `TreeView` |
| **Surfaces & Overlays** | `Modal`, `Dialog`, `CommandPalette`, `ChatBot` *(BETA)*, `Tooltip`, `Popover`, `ContextMenu` |

See the **[interactive documentation](https://kunalt96.github.io/tonalkit-ui/)** for live editable examples, API tables, and accessibility guidelines.

---

## Browser Support

Evergreen browsers supporting CSS `@layer`, `color-mix()`, and `:has()`.

## License

[MIT](https://github.com/kunalt96/tonalkit-ui/blob/main/packages/react/LICENSE)
