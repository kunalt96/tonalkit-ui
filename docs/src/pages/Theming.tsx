import { useMemo, useState } from 'react';
import { Button, Card, CardActions, CardContent, CardHeader, Checkbox, Chip, Input, ProgressBar, Stack, ThemeProvider, blueTheme, createTheme, darkTheme, themeToCssVars, useTheme, type ThemeColors, type Theme } from '@kuntiwar/tonalkit';
import { CodeBlock } from '../components/CodeBlock';
import { LiveExample } from '../components/LiveExample';
import { PropsTable } from '../components/PropsTable';
import { p } from '../content/types';

const hex2rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const; };
const rgb2hex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a: string, b: string, t: number) => { const x = hex2rgb(a); const y = hex2rgb(b); return rgb2hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); };
const lum = (h: string) => { const [r, g, b] = hex2rgb(h).map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }) as [number, number, number]; return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const readable = (bg: string) => (lum(bg) > 0.45 ? '#1b1b1f' : '#ffffff');

function role(seed: string, dark: boolean) {
  const main = dark ? mix(seed, '#ffffff', 0.45) : seed;
  const container = dark ? mix(seed, '#000000', 0.6) : mix(seed, '#ffffff', 0.82);
  return { main, on: readable(main), container, onContainer: dark ? mix(seed, '#ffffff', 0.8) : mix(seed, '#000000', 0.7) };
}

function buildTheme(primary: string, secondary: string, tertiary: string, dark: boolean): Theme {
  const base = dark ? darkTheme : blueTheme;
  const P = role(primary, dark); const S = role(secondary, dark); const T = role(tertiary, dark);
  const colors: Partial<ThemeColors> = {
    primary: P.main, onPrimary: P.on, primaryContainer: P.container, onPrimaryContainer: P.onContainer,
    secondary: S.main, onSecondary: S.on, secondaryContainer: S.container, onSecondaryContainer: S.onContainer,
    tertiary: T.main, onTertiary: T.on, tertiaryContainer: T.container, onTertiaryContainer: T.onContainer,
    inversePrimary: dark ? primary : mix(primary, '#ffffff', 0.5),
  };
  return createTheme({ name: 'custom', colors }, base);
}

function ThemeBuilder() {
  const [primary, setPrimary] = useState('#2e7d32');
  const [secondary, setSecondary] = useState('#6d4c41');
  const [tertiary, setTertiary] = useState('#00838f');
  const [dark, setDark] = useState(false);
  const theme = useMemo(() => buildTheme(primary, secondary, tertiary, dark), [primary, secondary, tertiary, dark]);
  const code = `import { createTheme, blueTheme } from '@kuntiwar/tonalkit';

export const myTheme = createTheme(
  {
    name: 'custom',
    colors: {
      primary: '${theme.colors.primary}',
      onPrimary: '${theme.colors.onPrimary}',
      primaryContainer: '${theme.colors.primaryContainer}',
      onPrimaryContainer: '${theme.colors.onPrimaryContainer}',
      secondary: '${theme.colors.secondary}',
      onSecondary: '${theme.colors.onSecondary}',
      secondaryContainer: '${theme.colors.secondaryContainer}',
      onSecondaryContainer: '${theme.colors.onSecondaryContainer}',
      tertiary: '${theme.colors.tertiary}',
      onTertiary: '${theme.colors.onTertiary}',
      tertiaryContainer: '${theme.colors.tertiaryContainer}',
      onTertiaryContainer: '${theme.colors.onTertiaryContainer}',
    },
  },
  ${dark ? 'darkTheme' : 'blueTheme'},
);`;
  return (
    <div>
      <div className="docs-pickers">
        <label className="docs-picker"><input type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} /> Primary</label>
        <label className="docs-picker"><input type="color" value={secondary} onChange={(e) => setSecondary(e.target.value)} /> Secondary</label>
        <label className="docs-picker"><input type="color" value={tertiary} onChange={(e) => setTertiary(e.target.value)} /> Tertiary</label>
        <Checkbox label="Dark surfaces" checked={dark} onChange={(e) => setDark(e.target.checked)} />
      </div>
      <ThemeProvider theme={theme} style={{ padding: 24, borderRadius: 16, border: '1px solid var(--tk-color-outline-variant)' }}>
        <Stack spacing={4}>
          <Stack direction="row" spacing={2} wrap alignItems="center">
            <Button>Filled</Button><Button variant="tonal">Tonal</Button><Button variant="outlined">Outlined</Button><Button variant="text">Text</Button>
            <Chip variant="filter" selected>Selected</Chip><Chip variant="assist">Assist</Chip>
          </Stack>
          <ProgressBar value={62} showValue />
          <Card variant="outlined">
            <CardHeader title="Preview card" subtitle="Using your colours" />
            <CardContent><Input label="Email" defaultValue="you@example.com" fullWidth /></CardContent>
            <CardActions><Button size="sm">Save</Button><Button size="sm" variant="text" color="tertiary">Cancel</Button></CardActions>
          </Card>
        </Stack>
      </ThemeProvider>
      <div style={{ marginTop: 16 }}><CodeBlock label="myTheme.ts" code={code} /></div>
    </div>
  );
}

const groupsOrder: Array<[string, string[]]> = [
  ['Primary', ['primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer']],
  ['Secondary', ['secondary', 'onSecondary', 'secondaryContainer', 'onSecondaryContainer']],
  ['Tertiary', ['tertiary', 'onTertiary', 'tertiaryContainer', 'onTertiaryContainer']],
  ['Error', ['error', 'onError', 'errorContainer', 'onErrorContainer']],
  ['Status', ['success', 'successContainer', 'warning', 'warningContainer', 'info', 'infoContainer']],
  ['Surface', ['surface', 'surfaceContainerLowest', 'surfaceContainerLow', 'surfaceContainer', 'surfaceContainerHigh', 'surfaceContainerHighest', 'onSurface', 'onSurfaceVariant']],
  ['Outline & inverse', ['outline', 'outlineVariant', 'inverseSurface', 'inverseOnSurface', 'inversePrimary']],
];
const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

function ColorTokens() {
  const { theme } = useTheme();
  const colors = theme.colors as unknown as Record<string, string>;
  return (
    <div>
      {groupsOrder.map(([title, keys]) => (
        <div key={title} style={{ marginBottom: 20 }}>
          <h3 style={{ font: 'var(--tk-type-title-medium)', margin: '0 0 8px', color: 'var(--tk-color-on-surface)' }}>{title}</h3>
          <div className="docs-swatches">
            {keys.map((k) => {
              const bg = colors[k]!;
              const fg = k.startsWith('on') ? colors.surface! : colors[`on${k[0]!.toUpperCase()}${k.slice(1)}`] ?? (k.startsWith('surface') ? colors.onSurface! : '#fff');
              return (
                <div key={k} className="docs-swatch" style={{ background: bg, color: fg }}>
                  <b>{k}</b>
                  <span>--tk-color-{kebab(k)}</span>
                  <span>{bg}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

const themeShape = [
  p('name', 'string', undefined, 'Unique name. Written to `data-tk-theme` on the root element.', true),
  p('mode', "'light' | 'dark'", undefined, 'Sets the CSS `color-scheme` so native controls (scrollbars, date inputs) match.', true),
  p('colors', 'ThemeColors', undefined, 'All colour roles (see the tables above).', true),
  p('typography', '{ fontFamily: string; scale: Record<TypographyRole, TypographyStyle> }', undefined, 'Font family and the 15-role Material type scale (display, headline, title, body, label × large/medium/small).', true),
  p('shape', '{ none, xs, sm, md, lg, xl, xxl, full }', '0, 4, 8, 12, 16, 28, 48, 9999px', 'Corner radius scale.', true),
  p('elevation', '{ 0 … 5 }', undefined, 'Box-shadow strings for elevation levels 0–5.', true),
  p('motion', '{ duration, easing }', undefined, 'Duration (`short1…long2`) and easing curves (`standard`, `emphasized`…).', true),
  p('zIndex', '{ sticky, drawer, modal, popover, toast, tooltip }', undefined, 'Stacking order of overlays.', true),
  p('spacing', 'number', '4', 'Base spacing unit in px; used by `Stack` and `Grid` gaps.', true),
];

export function Theming() {
  const { theme } = useTheme();
  const vars = Object.entries(themeToCssVars(theme)).filter(([k]) => k.startsWith('--tk-radius') || k.startsWith('--tk-elevation') || k.startsWith('--tk-duration')).slice(0, 14);
  return (
    <div className="docs-content">
      <p className="docs-eyebrow">Guides</p>
      <h1 className="docs-h1">Theming</h1>
      <p className="docs-lead">Every colour, font size, corner radius, shadow and animation timing in TonalKit comes from a <strong>theme</strong>: a plain object turned into CSS variables by <code>ThemeProvider</code>. Use a built-in theme, switch at runtime, or create your own.</p>

      <h2 className="docs-h2">Built-in themes</h2>
      <p>Three themes ship with the library and are exported as objects (<code>blueTheme</code>, <code>pinkTheme</code>, <code>darkTheme</code>) and by name in the <code>themes</code> map.</p>
      <LiveExample
        example={{
          title: 'Blue, pink and dark',
          layout: 'block',
          code: `<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
  {['blue', 'pink', 'dark'].map((name) => (
    <ThemeProvider key={name} theme={name} style={{ padding: 20, borderRadius: 16, border: '1px solid var(--tk-color-outline-variant)' }}>
      <Stack spacing={3}>
        <Chip variant="assist" icon={<Icon name="star" />} style={{ alignSelf: 'flex-start' }}>{name}</Chip>
        <Input label="Email" defaultValue="hello@tonalkit.dev" fullWidth />
        <Stack direction="row" spacing={2}>
          <Button>Save</Button>
          <Button variant="tonal">Cancel</Button>
        </Stack>
        <ProgressBar value={60} />
      </Stack>
    </ThemeProvider>
  ))}
</div>`,
        }}
      />

      <h2 className="docs-h2">Switching themes at runtime</h2>
      <p>Pass a controlled <code>theme</code> prop, or use <code>useTheme().setTheme</code> from anywhere below the provider. <code>setTheme</code> accepts a theme object or a built-in name.</p>
      <CodeBlock label="ThemeSwitcher.tsx" code={`import { useTheme } from '@kuntiwar/tonalkit';\n\nfunction ThemeSwitcher() {\n  const { theme, setTheme } = useTheme();\n  return (\n    <select value={theme.name} onChange={(e) => setTheme(e.target.value as 'blue' | 'pink' | 'dark')}>\n      <option value="blue">Blue</option>\n      <option value="pink">Pink</option>\n      <option value="dark">Dark</option>\n    </select>\n  );\n}`} />
      <LiveExample
        example={{
          title: 'useTheme()',
          code: `() => {
  const { theme, setTheme } = useTheme();
  return (
    <>
      <span>Current theme: <b>{theme.name}</b></span>
      {['blue', 'pink', 'dark'].map((n) => (
        <Button key={n} size="sm" variant={theme.name === n ? 'filled' : 'outlined'} onClick={() => setTheme(n)}>{n}</Button>
      ))}
    </>
  );
}`,
        }}
      />

      <h2 className="docs-h2">Create your own theme</h2>
      <p>Use <code>createTheme(overrides, base?)</code>. It deep-merges your overrides onto a base theme (the blue theme by default), so you only specify what changes. Pass the result to <code>ThemeProvider</code>.</p>
      <LiveExample
        example={{
          title: 'createTheme',
          description: 'A custom brand theme with its own colours, a squarer shape scale and a different font.',
          layout: 'block',
          code: `() => {
  const brand = createTheme({
    name: 'brand',
    colors: {
      primary: '#7b1fa2', onPrimary: '#ffffff',
      primaryContainer: '#f3d9fa', onPrimaryContainer: '#2e0a3a',
      secondaryContainer: '#e9ddf0', onSecondaryContainer: '#27142f',
    },
    shape: { sm: '4px', md: '6px', full: '8px' },
    typography: { fontFamily: 'Georgia, serif' },
  });
  return (
    <ThemeProvider theme={brand} style={{ padding: 24, borderRadius: 12, border: '1px solid var(--tk-color-outline-variant)' }}>
      <Stack direction="row" spacing={2} wrap alignItems="center">
        <Button>Brand button</Button>
        <Button variant="tonal">Tonal</Button>
        <Chip variant="filter" selected>Chip</Chip>
        <Input label="Name" size="sm" />
      </Stack>
    </ThemeProvider>
  );
}`,
        }}
      />
      <CodeBlock label="theme.ts" code={`import { createTheme, darkTheme, ThemeProvider } from '@kuntiwar/tonalkit';\n\nconst brandDark = createTheme(\n  { name: 'brand-dark', colors: { primary: '#d0a5ff' } },\n  darkTheme, // use another theme as the base\n);\n\n<ThemeProvider theme={brandDark}>…</ThemeProvider>`} />

      <h2 className="docs-h2">Theme builder</h2>
      <p>Pick three colours and see a theme generated live. Copy the generated <code>createTheme</code> code into your project and fine-tune any role.</p>
      <ThemeBuilder />

      <h2 className="docs-h2">Colour tokens</h2>
      <p>Showing the active theme (<strong>{theme.name}</strong>). Switch themes with the chips in the header. Each role is available as a CSS variable named <code>--tk-color-&lt;kebab-case-name&gt;</code>.</p>
      <ColorTokens />

      <h2 className="docs-h2">Using tokens in your own CSS</h2>
      <p>Because the theme is just CSS variables, your own components can follow it automatically.</p>
      <CodeBlock label="my.css" code={`.my-banner {\n  background: var(--tk-color-primary-container);\n  color: var(--tk-color-on-primary-container);\n  border-radius: var(--tk-radius-md);\n  font: var(--tk-type-title-medium);\n  box-shadow: var(--tk-elevation-2);\n  transition: box-shadow var(--tk-duration-short4) var(--tk-easing-standard);\n}`} />
      <p>To tweak a single token for one area, override the variable on any element:</p>
      <CodeBlock label="override.css" code={`.compact-area {\n  --tk-radius-full: 8px; /* buttons and chips become less round here */\n}`} />
      <div className="docs-tablewrap" style={{ marginTop: 16 }}>
        <table className="docs-table">
          <thead><tr><th>Variable</th><th>Value (active theme)</th></tr></thead>
          <tbody>{vars.map(([k, v]) => <tr key={k}><td><code>{k}</code></td><td><code>{v}</code></td></tr>)}</tbody>
        </table>
      </div>
      <p>Other families: <code>--tk-type-&lt;role&gt;</code> (font shorthand, e.g. <code>--tk-type-body-medium</code>), <code>--tk-easing-*</code>, <code>--tk-z-*</code> and <code>--tk-space</code>.</p>

      <h2 className="docs-h2">Theme object reference</h2>
      <PropsTable table={{ name: 'Theme', description: 'The shape of a theme. `createTheme` accepts a deep-partial of this.', props: themeShape }} />
      <PropsTable table={{ name: 'ThemeProvider', props: [
        p('theme', "Theme | 'blue' | 'pink' | 'dark'", undefined, 'Controlled theme (object or built-in name).'),
        p('defaultTheme', "Theme | 'blue' | 'pink' | 'dark'", "'blue'", 'Initial theme when uncontrolled.'),
        p('onThemeChange', '(theme: Theme) => void', undefined, 'Called when `setTheme` is used.'),
        p('target', "'wrapper' | 'root'", "'wrapper'", '`wrapper` applies variables to a `<div>` (SSR friendly, supports nesting). `root` applies them to `<html>` so the whole page, including the scrollbars, follows the theme.'),
        p('paintSurface', 'boolean', 'true', 'Paint the theme surface colour behind the wrapper.'),
        p('className / style', 'string / CSSProperties', undefined, 'Applied to the wrapper element.'),
      ] }} />
      <PropsTable table={{ name: 'Helpers', description: 'Exported from both `@kuntiwar/tonalkit` and `@kuntiwar/tonalkit/theme`.', props: [
        p('createTheme', '(overrides?: DeepPartial<Theme>, base?: Theme) => Theme', undefined, 'Deep-merge overrides onto a base theme (default: `blueTheme`).'),
        p('themeToCssVars', '(theme: Theme) => Record<string, string>', undefined, 'Flat map of CSS custom properties for a theme.'),
        p('themeToCss', '(theme: Theme, selector?: string) => string', undefined, 'CSS text, e.g. for static stylesheets or server-side injection.'),
        p('themes', '{ blue, pink, dark }', undefined, 'Map of built-in themes.'),
        p('useTheme', '() => { theme, setTheme, cssVars }', undefined, 'Hook for the active theme.'),
      ] }} />
    </div>
  );
}
