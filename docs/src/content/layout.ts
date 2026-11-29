import { p, type DocPage } from './types';

const htmlNote = 'Also accepts all native HTML attributes of the rendered element, and forwards `ref`.';

export const layoutPages: DocPage[] = [
  {
    slug: 'container',
    title: 'Container',
    group: 'Layout',
    description: 'Centers page content horizontally and limits its width, with responsive side gutters that follow the Material window size classes.',
    imports: ['Container'],
    examples: [
      {
        title: 'Basic',
        description: 'The default `maxWidth` is `lg` (1200px).',
        layout: 'block',
        code: `<Container style={{ background: 'var(--tk-color-surface-container)', borderRadius: 12, padding: 16 }}>
  <div className="docs-box">Content is centered and capped at 1200px</div>
</Container>`,
      },
      {
        title: 'Max width',
        description: '`sm` 600 · `md` 840 · `lg` 1200 · `xl` 1600 · `false` = fluid.',
        layout: 'column',
        code: `<>
  {['sm', 'md', 'lg', false].map((w) => (
    <Container key={String(w)} maxWidth={w} disableGutters style={{ width: '100%' }}>
      <div className="docs-box">maxWidth = {String(w)}</div>
    </Container>
  ))}
</>`,
      },
      {
        title: 'Render as another element',
        layout: 'block',
        code: `<Container as="main" maxWidth="sm" style={{ background: 'var(--tk-color-surface-container-low)', borderRadius: 12, padding: 16 }}>
  <div className="docs-box">I am a &lt;main&gt; element</div>
</Container>`,
      },
    ],
    api: [{ name: 'Container', description: htmlNote, props: [
      p('maxWidth', "'sm' | 'md' | 'lg' | 'xl' | false", "'lg'", 'Maximum width in px: 600, 840, 1200, 1600. `false` removes the limit.'),
      p('disableGutters', 'boolean', 'false', 'Remove the horizontal padding (16px, 24px from `sm`, 32px from `lg`).'),
      p('as', 'ElementType', "'div'", 'Element to render.'),
    ] }],
  },
  {
    slug: 'grid',
    title: 'Grid',
    group: 'Layout',
    description: 'A 12-column CSS grid. Items (`Col`) span a number of columns that can change at every breakpoint, mobile first.',
    imports: ['Grid', 'Col'],
    examples: [
      {
        title: 'Basic grid',
        layout: 'block',
        code: `<Grid gap={4} className="docs-grid-demo">
  <Col span={4}>4</Col>
  <Col span={4}>4</Col>
  <Col span={4}>4</Col>
  <Col span={8}>8</Col>
  <Col span={4}>4</Col>
</Grid>`,
      },
      {
        title: 'Responsive columns',
        description: 'Resize the window: 1 column on phones, 2 from 600px, 4 from 1200px. Spans cascade upward (mobile first).',
        layout: 'block',
        code: `<Grid gap={4} className="docs-grid-demo">
  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
    <Col key={n} xs={12} sm={6} lg={3}>Item {n}</Col>
  ))}
</Grid>`,
      },
      {
        title: 'Offset',
        description: '`offset` skips columns. Use a number for all sizes, or an object per breakpoint.',
        layout: 'block',
        code: `<Grid gap={4} className="docs-grid-demo">
  <Col span={4}>span 4</Col>
  <Col span={4} offset={4}>span 4, offset 4</Col>
  <Col span={6} offset={{ xs: 0, md: 3 }}>offset 3 from md</Col>
</Grid>`,
      },
      {
        title: 'Gap, alignment and full-width rows',
        layout: 'block',
        code: `<Grid gap={2} rowGap={6} alignItems="center" className="docs-grid-demo">
  <Col span={6}><div style={{ height: 80 }}>tall</div></Col>
  <Col span={6}>short</Col>
  <Col full>full row</Col>
</Grid>`,
      },
      {
        title: 'Custom number of columns',
        layout: 'block',
        code: `<Grid columns={6} gap={3} className="docs-grid-demo">
  <Col span={2}>2</Col><Col span={2}>2</Col><Col span={2}>2</Col>
  <Col span={3}>3</Col><Col span={3}>3</Col>
</Grid>`,
      },
    ],
    api: [
      { name: 'Grid', description: htmlNote, props: [
        p('columns', 'number', '12', 'Number of columns in the grid.'),
        p('gap', 'number', '4', 'Row and column gap in spacing units (1 unit = 4px by default, so `4` = 16px).'),
        p('rowGap / columnGap', 'number', undefined, 'Override the gap for one axis.'),
        p('alignItems / justifyItems', 'CSSProperties', undefined, 'CSS alignment of items inside their cells.'),
        p('as', 'ElementType', "'div'", 'Element to render.'),
      ] },
      { name: 'Col', description: 'Spans are 1–12. Values for larger breakpoints override smaller ones. ' + htmlNote, props: [
        p('span', 'number | "auto"', undefined, 'Columns to span at every size (same as `xs`).'),
        p('xs / sm / md / lg / xl', 'number | "auto"', undefined, 'Columns to span from that breakpoint upwards (0, 600, 840, 1200, 1600px).'),
        p('offset', 'number | Partial<Record<Breakpoint, number>>', undefined, 'Columns to skip before the item.'),
        p('full', 'boolean', 'false', 'Span the whole row regardless of the column count.'),
        p('as', 'ElementType', "'div'", 'Element to render.'),
      ] },
    ],
    accessibility: ['The grid is purely visual; the DOM order is the reading order. Keep content in a logical order and avoid relying on `offset` to reorder.'],
  },
  {
    slug: 'stack',
    title: 'Stack',
    group: 'Layout',
    description: 'One-dimensional flex layout with consistent spacing between children, and an optional divider.',
    imports: ['Stack'],
    examples: [
      {
        title: 'Column (default)',
        code: `<Stack spacing={2} style={{ width: 240 }}>
  <div className="docs-box">One</div>
  <div className="docs-box">Two</div>
  <div className="docs-box">Three</div>
</Stack>`,
      },
      {
        title: 'Row with wrapping',
        code: `<Stack direction="row" spacing={2} wrap>
  <Button>One</Button><Button variant="tonal">Two</Button><Button variant="outlined">Three</Button><Button variant="text">Four</Button>
</Stack>`,
      },
      {
        title: 'Dividers',
        code: `<Stack direction="row" spacing={2} alignItems="center" divider={<Divider orientation="vertical" style={{ height: 24 }} />}>
  <span>Home</span><span>Products</span><span>About</span>
</Stack>`,
      },
      {
        title: 'Alignment',
        layout: 'block',
        code: `<Stack direction="row" spacing={4} justifyContent="space-between" alignItems="flex-end" style={{ height: 100 }}>
  <div className="docs-box">Left</div>
  <div className="docs-box" style={{ height: 70 }}>Tall</div>
  <div className="docs-box">Right</div>
</Stack>`,
      },
    ],
    api: [{ name: 'Stack', description: htmlNote, props: [
      p('direction', "'row' | 'column'", "'column'", 'Main axis.'),
      p('spacing', 'number', '2', 'Gap between children in spacing units (1 unit = 4px).'),
      p('alignItems', 'CSSProperties["alignItems"]', undefined, 'Cross-axis alignment.'),
      p('justifyContent', 'CSSProperties["justifyContent"]', undefined, 'Main-axis distribution.'),
      p('wrap', 'boolean', 'false', 'Allow children to wrap.'),
      p('divider', 'ReactNode', undefined, 'Element inserted between each pair of children.'),
      p('as', 'ElementType', "'div'", 'Element to render.'),
    ] }],
  },
  {
    slug: 'breakpoints',
    title: 'Breakpoints & hooks',
    group: 'Layout',
    description: 'TonalKit follows the Material 3 window size classes. Use the hooks to adapt behaviour to the viewport, or the same widths in your own media queries.',
    imports: ['useBreakpoint', 'useBreakpointUp', 'useMediaQuery', 'breakpoints'],
    notes: ['Breakpoints are minimum widths: `xs` 0 · `sm` 600 · `md` 840 · `lg` 1200 · `xl` 1600 (px). They are constants so that CSS (Grid, Container) and JS hooks always agree.'],
    examples: [
      {
        title: 'useBreakpoint',
        description: 'Resize the window to see the label change. Returns `xs` during server rendering.',
        code: `() => {
  const bp = useBreakpoint();
  return <Chip variant="assist" icon={<Icon name="dashboard" />}>Current breakpoint: {bp}</Chip>;
}`,
      },
      {
        title: 'useBreakpointUp',
        code: `() => {
  const isDesktop = useBreakpointUp('md');
  return <Alert severity={isDesktop ? 'success' : 'warning'} style={{ width: '100%' }}>{isDesktop ? 'Wide layout (≥ 840px)' : 'Compact layout (< 840px)'}</Alert>;
}`,
      },
      {
        title: 'useMediaQuery',
        code: `() => {
  const dark = useMediaQuery('(prefers-color-scheme: dark)');
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  return (
    <Stack direction="row" spacing={2}>
      <Chip variant="assist">OS dark mode: {String(dark)}</Chip>
      <Chip variant="assist">Reduced motion: {String(reduce)}</Chip>
    </Stack>
  );
}`,
      },
    ],
    api: [
      { name: 'Hooks', props: [
        p('useBreakpoint', '() => Breakpoint', undefined, 'The largest breakpoint that currently matches.'),
        p('useBreakpointUp', '(bp: Breakpoint) => boolean', undefined, 'True when the viewport is at least that wide.'),
        p('useMediaQuery', '(query: string) => boolean', undefined, 'Subscribes to any CSS media query. Returns `false` on the server.'),
        p('breakpoints', '{ xs: 0, sm: 600, md: 840, lg: 1200, xl: 1600 }', undefined, 'The constants (also exported from `@kuntiwar/tonalkit/theme`).'),
      ] },
    ],
  },
];
