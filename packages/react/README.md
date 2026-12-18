# @kuntiwar/tonalkit

Material Design 3 for React: a token-driven theme system, layout primitives and 30+ accessible components.

```bash
npm install @kuntiwar/tonalkit
```

```tsx
import { ThemeProvider, ToastProvider, Button, Input } from '@kuntiwar/tonalkit';
import '@kuntiwar/tonalkit/styles.css';

export default function App() {
  return (
    <ThemeProvider theme="blue">   {/* "blue" | "pink" | "dark" | your own theme object */}
      <ToastProvider>
        <Input label="Email" />
        <Button>Save</Button>
      </ToastProvider>
    </ThemeProvider>
  );
}
```

Requires React 18+. Import `@kuntiwar/tonalkit/styles.css` once. All styles live in a CSS cascade layer called `tonalkit`, so your own CSS always wins.

## Theming

```tsx
import { createTheme, darkTheme, ThemeProvider, useTheme } from '@kuntiwar/tonalkit';

const brand = createTheme({ name: 'brand', colors: { primary: '#7b1fa2', onPrimary: '#fff' } }); // base: blue theme
const brandDark = createTheme({ name: 'brand-dark', colors: { primary: '#d0a5ff' } }, darkTheme);

<ThemeProvider theme={brand}>…</ThemeProvider>

// switch at runtime
const { theme, setTheme } = useTheme();
setTheme('dark'); // or a theme object
```

Tokens (colours, type scale, shape, elevation, motion, z-index, spacing) become CSS variables prefixed `--tk-`, e.g. `var(--tk-color-primary)`, `var(--tk-radius-md)`, `var(--tk-type-body-medium)`. The pure TypeScript entry `@kuntiwar/tonalkit/theme` has no React or DOM dependency.

## What's included

**Layout:** Container, Grid / Col, Stack, `useBreakpoint`, `useBreakpointUp`, `useMediaQuery`

**Buttons & inputs:** Button, Input, Textarea, InputTags, Checkbox, Radio / RadioGroup, Rating, FileUpload, Calendar

**Data display:** Avatar / AvatarGroup, Badge, Chip, Card, DataGrid, Divider, Skeleton, Panel, Accordion, Icon, Collapse

**Feedback:** Alert, Toast (`ToastProvider`, `useToast`), ProgressBar / ProgressCircle, Loader / Spinner

**Navigation:** Tabs, Breadcrumb, Pagination (`usePagination`), Stepper, Navbar, Sidebar, TreeView

**Surfaces & overlays:** Modal, Dialog, CommandPalette, Tooltip, Popover, ContextMenu (double right-click)

Every component is typed, forwards refs and accepts native HTML attributes. Full documentation with live examples and API tables is in the repository's `docs` site.

## License

MIT
