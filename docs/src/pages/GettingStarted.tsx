import { Alert } from '@kuntiwar/tonalkit';
import { CodeBlock } from '../components/CodeBlock';
import { LiveExample } from '../components/LiveExample';

export function GettingStarted() {
  return (
    <div className="docs-content">
      <p className="docs-eyebrow">Getting started</p>
      <h1 className="docs-h1">Installation</h1>
      <p className="docs-lead">Add TonalKit to a React 18+ project in three steps: install, import the stylesheet, and wrap your app in a <code>ThemeProvider</code>.</p>

      <h2 className="docs-h2">1. Install</h2>
      <CodeBlock label="npm" code="npm install @kuntiwar/tonalkit" />
      <CodeBlock label="pnpm" code="pnpm add @kuntiwar/tonalkit" />
      <CodeBlock label="yarn" code="yarn add @kuntiwar/tonalkit" />
      <p><code>react</code> and <code>react-dom</code> (18 or newer) are peer dependencies.</p>

      <h2 className="docs-h2">2. Import the stylesheet</h2>
      <p>Import it once, at the root of your app. All component styles live in a CSS cascade layer called <code>tonalkit</code>, so your own CSS always wins without specificity fights.</p>
      <CodeBlock label="main.tsx" code="import '@kuntiwar/tonalkit/styles.css';" />

      <h2 className="docs-h2">3. Add the ThemeProvider</h2>
      <p>The provider applies the theme's design tokens as CSS variables. Pick a built-in theme by name (<code>"blue"</code>, <code>"pink"</code> or <code>"dark"</code>) or pass a theme object.</p>
      <CodeBlock
        label="App.tsx"
        code={`import { ThemeProvider, ToastProvider, Button } from '@kuntiwar/tonalkit';

export default function App() {
  return (
    <ThemeProvider theme="blue">
      <ToastProvider>
        <Button>Hello</Button>
      </ToastProvider>
    </ThemeProvider>
  );
}`}
      />
      <LiveExample example={{ title: 'Try it', description: 'Everything on this site is live. Press “Code” to read or edit an example.', code: `<Button startIcon={<Icon name="check" />}>It works</Button>` }} />

      <h2 className="docs-h2">Next.js and SSR</h2>
      <p>The React entry is marked <code>"use client"</code>, so components can be imported from client components in the App Router. Theme variables are rendered inline by <code>ThemeProvider</code>, so there is no flash of unstyled content on the server.</p>
      <CodeBlock
        label="app/layout.tsx"
        code={`import '@kuntiwar/tonalkit/styles.css';
import { ThemeProvider } from '@kuntiwar/tonalkit';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <ThemeProvider theme="blue">{children}</ThemeProvider>
      </body>
    </html>
  );
}`}
      />

      <h2 className="docs-h2">Using the theme without React</h2>
      <p>Tokens, built-in themes and <code>createTheme</code> are also exported from <code>@kuntiwar/tonalkit/theme</code>, a pure TypeScript entry with no React or DOM dependency. A future React Native package reuses it.</p>
      <CodeBlock label="theme.ts" code={`import { createTheme, blueTheme, themeToCss } from '@kuntiwar/tonalkit/theme';\n\nconst brand = createTheme({ name: 'brand', colors: { primary: '#0b6bcb' } }, blueTheme);\nconsole.log(themeToCss(brand));`} />

      <h2 className="docs-h2">Requirements</h2>
      <ul className="docs-list">
        <li>React and React DOM 18 or newer.</li>
        <li>Evergreen browsers (CSS <code>@layer</code>, <code>color-mix()</code> and <code>:has()</code> are used).</li>
        <li>The Roboto font is recommended. Add it with a <code>&lt;link&gt;</code> tag, or set your own with <code>typography.fontFamily</code> in a custom theme.</li>
      </ul>
      <Alert severity="info" title="Tree shaking">The package is ESM with <code>sideEffects</code> limited to CSS, so unused components are removed by modern bundlers.</Alert>
    </div>
  );
}
