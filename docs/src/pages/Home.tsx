import { Button, Card, CardContent, Icon, Stack, type IconName } from '@kuntiwar/tonalkit';
import { CodeBlock } from '../components/CodeBlock';
import { groups, pages } from '../content';
import { href } from '../router';

const features: Array<{ icon: IconName; title: string; text: string }> = [
  { icon: 'settings', title: 'Token-driven themes', text: 'Colours, type, shape, elevation and motion are design tokens. Ship blue, pink or dark out of the box — or bring your own theme.' },
  { icon: 'star', title: 'Material Design 3', text: 'Tonal surfaces, state layers, pill buttons and the M3 type scale, implemented faithfully.' },
  { icon: 'check-circle', title: 'Accessible', text: 'Keyboard navigation, focus management, ARIA roles and reduced-motion support in every component.' },
  { icon: 'file', title: 'TypeScript first', text: 'Fully typed props with JSDoc. Theme tokens and every component prop autocomplete in your editor.' },
  { icon: 'dashboard', title: 'Zero runtime CSS-in-JS', text: 'Plain CSS in a cascade layer plus CSS variables. Fast, SSR friendly and easy to override.' },
  { icon: 'home', title: 'React Native ready', text: 'The theme package has no DOM dependency, so a native renderer can share the exact same tokens.' },
];

export function Home() {
  return (
    <div className="docs-content">
      <div className="docs-hero">
        <h1>Material Design 3, for React.</h1>
        <p>TonalKit is a themeable component library with layout primitives, 30+ accessible components and three built-in themes.</p>
        <Stack direction="row" spacing={3} wrap>
          <Button as="a" href={href('/installation')} size="lg">Get started</Button>
          <Button as="a" href={href('/components/button')} size="lg" variant="outlined">Browse components</Button>
        </Stack>
      </div>
      <CodeBlock label="Install" code="npm install @kuntiwar/tonalkit" />
      <CodeBlock
        label="App.tsx"
        code={`import { ThemeProvider, Button } from '@kuntiwar/tonalkit';
import '@kuntiwar/tonalkit/styles.css';

export default function App() {
  return (
    <ThemeProvider theme="blue">
      <Button>Hello Material</Button>
    </ThemeProvider>
  );
}`}
      />
      <h2 className="docs-h2">Why TonalKit</h2>
      <div className="docs-featuregrid">
        {features.map((f) => (
          <Card key={f.title} variant="outlined">
            <CardContent>
              <Icon name={f.icon} size={28} style={{ color: 'var(--tk-color-primary)' }} />
              <h3 style={{ font: 'var(--tk-type-title-medium)', margin: '12px 0 4px', color: 'var(--tk-color-on-surface)' }}>{f.title}</h3>
              <div>{f.text}</div>
            </CardContent>
          </Card>
        ))}
      </div>
      <h2 className="docs-h2">Components</h2>
      {groups.map((g) => (
        <div key={g} style={{ marginBottom: 24 }}>
          <h3 style={{ font: 'var(--tk-type-title-medium)', margin: '0 0 12px', color: 'var(--tk-color-on-surface)' }}>{g}</h3>
          <div className="docs-cardlist">
            {pages.filter((p) => p.group === g).map((p) => (
              <Card key={p.slug} as="a" href={href(`/components/${p.slug}`)} interactive variant="filled">
                <CardContent style={{ color: 'var(--tk-color-on-surface)', font: 'var(--tk-type-label-large)' }}>{p.title}</CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
