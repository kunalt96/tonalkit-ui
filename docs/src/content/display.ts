import { p, type DocPage } from './types';

const htmlNote = 'Also accepts all native HTML attributes of the rendered element, and forwards `ref`.';

export const displayPages: DocPage[] = [
  {
    slug: 'icon',
    title: 'Icon',
    group: 'Data Display',
    description: 'SVG icons from a built-in Material Icons subset, or any custom 24×24 SVG. Icons inherit the current text colour.',
    imports: ['Icon', 'iconPaths'],
    examples: [
      { title: 'Built-in icons', layout: 'block', code: `<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 12 }}>
  {Object.keys(iconPaths).map((n) => (
    <div key={n} style={{ display: 'grid', justifyItems: 'center', gap: 6, padding: 12, borderRadius: 12, background: 'var(--tk-color-surface-container-low)' }}>
      <Icon name={n} size={28} />
      <code style={{ fontSize: 11 }}>{n}</code>
    </div>
  ))}
</div>` },
      { title: 'Size and colour', code: `<>
  <Icon name="star" size={16} />
  <Icon name="star" size={24} />
  <Icon name="star" size={40} style={{ color: 'var(--tk-color-tertiary)' }} />
  <Icon name="favorite" size="2.5rem" style={{ color: 'var(--tk-color-error)' }} />
</>` },
      { title: 'Custom SVG and accessible title', code: `<>
  <Icon size={32} title="Sparkle"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" /></Icon>
  <Icon name="info" title="More information" />
</>` },
    ],
    api: [{ name: 'Icon', description: 'Extends native SVG attributes and forwards `ref`. Only the icons you reference are kept by your bundler when you use custom children; the built-in set is small (about 40 icons).', props: [
      p('name', 'IconName', undefined, 'Built-in icon name.'),
      p('size', 'number | string', '24', 'Pixels or any CSS length.'),
      p('title', 'string', undefined, 'Accessible label. Without it the icon is `aria-hidden`.'),
      p('children', 'ReactNode', undefined, 'Custom SVG content in a 24×24 viewBox.'),
    ] }],
    accessibility: ['Decorative by default (`aria-hidden`). Provide `title` when the icon alone conveys meaning.'],
  },
  {
    slug: 'collapse',
    title: 'Collapse',
    group: 'Data Display',
    description: 'Animates height between 0 and the natural content height. Used internally by Accordion, Panel, Sidebar and Stepper, and exported for your own components.',
    imports: ['Collapse'],
    examples: [
      { title: 'Basic', layout: 'block', code: `() => {
  const [open, setOpen] = useState(false);
  return (
    <Stack spacing={2}>
      <Button variant="tonal" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Hide' : 'Show'} details</Button>
      <Collapse open={open}><div className="docs-box">Any content here expands and collapses smoothly.</div></Collapse>
    </Stack>
  );
}` },
    ],
    api: [{ name: 'Collapse', description: htmlNote, props: [
      p('open', 'boolean', undefined, 'Whether the content is expanded.', true),
    ] }],
    accessibility: ['Collapsed content is `visibility: hidden` and `aria-hidden`, so it cannot be focused or read.'],
  },
  {
    slug: 'avatar',
    title: 'Avatar',
    group: 'Data Display',
    description: 'Represents a person or entity with an image, initials or an icon. Falls back gracefully when an image fails to load.',
    imports: ['Avatar', 'AvatarGroup'],
    examples: [
      { title: 'Initials, images and icons', code: `<>
  <Avatar name="Ada Lovelace" />
  <Avatar name="Grace Hopper" />
  <Avatar name="Linus" />
  <Avatar src="https://invalid.example/missing.png" name="Broken Image" />
  <Avatar><Icon name="star" /></Avatar>
  <Avatar />
</>` },
      { title: 'Sizes and shape', code: `<>
  <Avatar name="S" size="sm" /><Avatar name="M" /><Avatar name="L" size="lg" /><Avatar name="XL" size="xl" />
  <Avatar name="Rounded" shape="rounded" size="lg" />
  <Avatar name="Custom" size={72} />
</>` },
      { title: 'Status and badge', code: `<>
  <Avatar name="Online User" status="online" />
  <Avatar name="Busy User" status="busy" />
  <Avatar name="Away User" status="away" />
  <Badge count={4} overlap="circular"><Avatar name="With Badge" /></Badge>
</>` },
      { title: 'Group', code: `<AvatarGroup max={4}>
  {['Ada L', 'Grace H', 'Alan T', 'Linus T', 'Margaret H', 'Dennis R'].map((n) => <Avatar key={n} name={n} />)}
</AvatarGroup>` },
    ],
    api: [
      { name: 'Avatar', description: htmlNote, props: [
        p('src', 'string', undefined, 'Image URL. Falls back to initials/icon on error.'),
        p('alt', 'string', undefined, 'Image alt text (defaults to `name`).'),
        p('name', 'string', undefined, 'Used for initials and a stable background colour.'),
        p('size', "'sm' | 'md' | 'lg' | 'xl' | number", "'md'", '32 / 40 / 56 / 96px, or any px number.'),
        p('shape', "'circle' | 'rounded'", "'circle'", 'Shape.'),
        p('status', "'online' | 'offline' | 'busy' | 'away'", undefined, 'Presence dot.'),
        p('children', 'ReactNode', undefined, 'Custom content (e.g. an icon) when there is no image or name.'),
      ] },
      { name: 'AvatarGroup', props: [
        p('max', 'number', '4', 'Avatars shown before the “+N” overflow avatar.'),
        p('size', 'AvatarProps["size"]', "'md'", 'Size of the overflow avatar.'),
      ] },
    ],
    accessibility: ['Images use `alt`; initials are exposed as `role="img"` with the full name.', 'Status dots have an accessible text label.'],
  },
  {
    slug: 'badge',
    title: 'Badge',
    group: 'Data Display',
    description: 'A small count, dot or label that describes the element it is attached to — like unread messages.',
    imports: ['Badge'],
    examples: [
      { title: 'Count on an icon', code: `<>
  <Badge count={4}><Icon name="mail" size={28} /></Badge>
  <Badge count={120} max={99}><Icon name="notifications" size={28} /></Badge>
  <Badge count={0} showZero><Icon name="star" size={28} /></Badge>
  <Badge count={0}><Icon name="favorite" size={28} /></Badge>
</>` },
      { title: 'Dot', code: `<>
  <Badge dot><Icon name="notifications" size={28} /></Badge>
  <Badge dot color="success"><Icon name="mail" size={28} /></Badge>
</>` },
      { title: 'Colors and positions', code: `<>
  <Badge count={3} color="primary"><Icon name="mail" size={28} /></Badge>
  <Badge count={3} color="tertiary" position="top-start"><Icon name="mail" size={28} /></Badge>
  <Badge count={3} color="success" position="bottom-end"><Icon name="mail" size={28} /></Badge>
  <Badge count={3} color="warning" position="bottom-start"><Icon name="mail" size={28} /></Badge>
</>` },
      { title: 'Standalone', description: 'Without children the badge renders inline, e.g. next to text.', code: `<>
  <span>Inbox <Badge count={12} color="primary" /></span>
  <span>New <Badge content="NEW" color="tertiary" /></span>
</>` },
    ],
    api: [{ name: 'Badge', description: htmlNote, props: [
      p('count', 'number', undefined, 'Number shown. Hidden when `0` unless `showZero`.'),
      p('content', 'ReactNode', undefined, 'Custom content instead of `count`.'),
      p('dot', 'boolean', 'false', 'Small dot without text.'),
      p('max', 'number', '99', 'Counts above show as `max+`.'),
      p('showZero', 'boolean', 'false', 'Show the badge for a count of 0.'),
      p('invisible', 'boolean', 'false', 'Hide the badge (animated).'),
      p('color', 'ColorRole', "'error'", 'Colour role.'),
      p('position', "'top-end' | 'top-start' | 'bottom-end' | 'bottom-start'", "'top-end'", 'Corner of the child.'),
      p('overlap', "'rectangular' | 'circular'", "'rectangular'", 'Use `circular` for round children like avatars.'),
      p('srLabel', 'string', undefined, 'Screen-reader text, e.g. “4 unread messages”.'),
      p('children', 'ReactNode', undefined, 'Element to attach to. Omit for an inline badge.'),
    ] }],
    accessibility: ['Add `srLabel` so the count has meaning without visual context, e.g. `srLabel="4 unread messages"`.'],
  },
  {
    slug: 'chip',
    title: 'Chip',
    group: 'Data Display',
    description: 'Compact elements for filters, input tokens, suggestions and quick actions.',
    imports: ['Chip'],
    examples: [
      { title: 'Assist and suggestion', code: `<>
  <Chip variant="assist" icon={<Icon name="calendar" />} onClick={() => {}}>Add to calendar</Chip>
  <Chip variant="suggestion" onClick={() => {}}>Try “dark mode”</Chip>
  <Chip variant="assist" elevated icon={<Icon name="star" />}>Elevated</Chip>
</>` },
      { title: 'Filter chips', code: `() => {
  const [sel, setSel] = useState(['Wi-Fi']);
  const toggle = (n) => setSel(sel.includes(n) ? sel.filter((x) => x !== n) : [...sel, n]);
  return <>{['Wi-Fi', 'Parking', 'Pool', 'Gym'].map((n) => <Chip key={n} variant="filter" selected={sel.includes(n)} onClick={() => toggle(n)}>{n}</Chip>)}</>;
}` },
      { title: 'Input chips (deletable)', code: `() => {
  const [tags, setTags] = useState(['React', 'Design', 'Material']);
  return <>{tags.map((t) => <Chip key={t} variant="input" avatar={<Avatar name={t} />} onDelete={() => setTags(tags.filter((x) => x !== t))}>{t}</Chip>)}</>;
}` },
      { title: 'Sizes and disabled', code: `<>
  <Chip size="sm" variant="assist">Small</Chip>
  <Chip variant="assist">Medium</Chip>
  <Chip variant="filter" disabled>Disabled</Chip>
</>` },
    ],
    api: [{ name: 'Chip', description: htmlNote, props: [
      p('variant', "'assist' | 'filter' | 'input' | 'suggestion'", "'assist'", 'Material chip type. Filter chips show a check when selected.'),
      p('selected', 'boolean', undefined, 'Selected state (filter / input).'),
      p('onClick', '(event) => void', undefined, 'Makes the chip clickable.'),
      p('onDelete', '(event) => void', undefined, 'Shows a remove (×) button.'),
      p('icon', 'ReactNode', undefined, 'Leading icon.'),
      p('avatar', 'ReactNode', undefined, 'Leading avatar (replaces `icon`).'),
      p('elevated', 'boolean', 'false', 'Shadow instead of an outline.'),
      p('size', "'sm' | 'md'", "'md'", '24 / 32px high.'),
      p('disabled', 'boolean', 'false', 'Disable interaction.'),
    ] }],
    accessibility: ['Clickable chips are real buttons; filter chips expose `aria-pressed`.', 'The delete button is separate and labelled “Remove”.'],
  },
  {
    slug: 'card',
    title: 'Card',
    group: 'Data Display',
    description: 'Containers that group related content and actions, in elevated, filled or outlined styles.',
    imports: ['Card', 'CardHeader', 'CardMedia', 'CardContent', 'CardActions'],
    examples: [
      { title: 'Variants', layout: 'row', code: `<>
  {['elevated', 'filled', 'outlined'].map((v) => (
    <Card key={v} variant={v} style={{ width: 240 }}>
      <CardHeader title={v} subtitle="Card variant" avatar={<Avatar name={v} size="sm" />} />
      <CardContent>Supporting text goes here.</CardContent>
      <CardActions><Button size="sm" variant="text">Action</Button></CardActions>
    </Card>
  ))}
</>` },
      { title: 'With media', code: `<Card style={{ width: 300 }}>
  <CardMedia height={140} style={{ background: 'linear-gradient(135deg, var(--tk-color-primary), var(--tk-color-tertiary))' }} />
  <CardHeader title="Mountain trip" subtitle="3 days · 12 photos" action={<Button iconOnly variant="text" aria-label="More"><Icon name="more-vert" /></Button>} />
  <CardContent>A short description of the album with the most important details.</CardContent>
  <CardActions align="end"><Button variant="text" size="sm">Share</Button><Button size="sm">Open</Button></CardActions>
</Card>` },
      { title: 'Interactive', description: 'With `onClick` (or `as="a"`) the card gets state layers and keyboard support.', code: `() => {
  const [n, setN] = useState(0);
  return (
    <Card variant="outlined" interactive onClick={() => setN(n + 1)} style={{ width: 260 }}>
      <CardContent><b style={{ color: 'var(--tk-color-on-surface)' }}>Clicked {n} times</b><br />Press Enter or Space too.</CardContent>
    </Card>
  );
}` },
      { title: 'Horizontal', layout: 'block', code: `<Card orientation="horizontal" variant="filled">
  <CardMedia style={{ background: 'linear-gradient(135deg, var(--tk-color-secondary), var(--tk-color-primary))', minHeight: 120 }} />
  <div style={{ flex: 1 }}>
    <CardHeader title="Horizontal card" subtitle="Media on the left" />
    <CardContent>Great for lists and search results.</CardContent>
  </div>
</Card>` },
    ],
    api: [
      { name: 'Card', description: htmlNote, props: [
        p('variant', "'elevated' | 'filled' | 'outlined'", "'elevated'", 'Surface style.'),
        p('interactive', 'boolean', 'auto', 'Adds state layers and pointer cursor. Defaults to `true` when `onClick` is set.'),
        p('orientation', "'vertical' | 'horizontal'", "'vertical'", 'Direction of the card sections.'),
        p('as / href', 'ElementType / string', "'div'", 'Render as a link or other element.'),
      ] },
      { name: 'CardHeader', props: [
        p('title', 'ReactNode', undefined, 'Heading.', true),
        p('subtitle', 'ReactNode', undefined, 'Secondary text.'),
        p('avatar', 'ReactNode', undefined, 'Leading element.'),
        p('action', 'ReactNode', undefined, 'Trailing element (icon button).'),
      ] },
      { name: 'CardMedia', props: [
        p('src / alt', 'string', undefined, 'Cover image.'),
        p('height', 'number | string', '180', 'Height of the media area.'),
      ] },
      { name: 'CardContent / CardActions', props: [p('align (CardActions)', "'start' | 'end' | 'between'", "'start'", 'Alignment of the actions.')] },
    ],
    accessibility: ['An interactive `div` card gets `role="button"`, `tabIndex=0` and Enter/Space activation. Prefer `as="a"` for navigation.'],
  },
  {
    slug: 'divider',
    title: 'Divider',
    group: 'Data Display',
    description: 'A thin line that separates content in lists, menus and layouts. Can carry a label.',
    imports: ['Divider'],
    examples: [
      { title: 'Variants', layout: 'column', code: `<div style={{ width: '100%' }}>
  <p>Full</p><Divider />
  <p>Inset</p><Divider variant="inset" />
  <p>Middle</p><Divider variant="middle" />
  <p>End</p>
</div>` },
      { title: 'With label', layout: 'block', code: `<Stack spacing={3}>
  <Divider>OR</Divider>
  <Divider align="start">Section</Divider>
  <Divider align="end">Settings</Divider>
</Stack>` },
      { title: 'Vertical', code: `<Stack direction="row" spacing={2} alignItems="center" style={{ height: 40 }}>
  <span>Left</span><Divider orientation="vertical" /><span>Middle</span><Divider orientation="vertical" /><span>Right</span>
</Stack>` },
    ],
    api: [{ name: 'Divider', description: htmlNote, props: [
      p('orientation', "'horizontal' | 'vertical'", "'horizontal'", 'Direction of the line.'),
      p('variant', "'full' | 'inset' | 'middle'", "'full'", '`inset` indents the start, `middle` both sides (16px).'),
      p('align', "'start' | 'center' | 'end'", "'center'", 'Position of the label.'),
      p('children', 'ReactNode', undefined, 'Label shown on the line.'),
    ] }],
    accessibility: ['Rendered as `<hr>` (or `role="separator"` when it has a label) with `aria-orientation`.'],
  },
  {
    slug: 'skeleton',
    title: 'Skeleton',
    group: 'Data Display',
    description: 'Placeholder shapes shown while content loads, to reduce layout shift.',
    imports: ['Skeleton'],
    examples: [
      { title: 'Variants', layout: 'column', code: `<>
  <Skeleton variant="text" width={240} />
  <Skeleton variant="circle" width={48} height={48} />
  <Skeleton variant="rect" width={240} height={80} />
  <Skeleton variant="rounded" width={240} height={80} />
</>` },
      { title: 'Text lines', code: `<div style={{ width: 280 }}><Skeleton lines={4} /></div>`, layout: 'block' },
      { title: 'Animation', layout: 'column', code: `<>
  <Skeleton animation="pulse" width={240} height={24} />
  <Skeleton animation="wave" width={240} height={24} />
  <Skeleton animation={false} width={240} height={24} />
</>` },
      { title: 'Loading card', code: `() => {
  const [loading, setLoading] = useState(true);
  return (
    <Stack spacing={2}>
      <Card variant="outlined" style={{ width: 300 }}>
        <CardHeader title={loading ? <Skeleton width={120} /> : 'Ada Lovelace'} subtitle={loading ? <Skeleton width={80} /> : 'Mathematician'} avatar={loading ? <Skeleton variant="circle" /> : <Avatar name="Ada Lovelace" />} />
        <CardContent>{loading ? <Skeleton lines={3} /> : 'Wrote the first algorithm intended for a machine.'}</CardContent>
      </Card>
      <Button variant="outlined" size="sm" onClick={() => setLoading(!loading)}>Toggle loading</Button>
    </Stack>
  );
}`, layout: 'block' },
    ],
    api: [{ name: 'Skeleton', description: htmlNote, props: [
      p('variant', "'text' | 'rect' | 'rounded' | 'circle'", "'text'", 'Shape.'),
      p('width / height', 'number | string', undefined, 'Dimensions (px number or CSS length).'),
      p('animation', "'pulse' | 'wave' | false", "'pulse'", 'Animation style.'),
      p('lines', 'number', '1', 'Number of text lines (last one is shorter).'),
    ] }],
    accessibility: ['Skeletons are `aria-hidden`. Announce loading state elsewhere (e.g. `aria-busy` on the region).'],
  },
  {
    slug: 'panel',
    title: 'Panel',
    group: 'Data Display',
    description: 'A grouped content area with a header, optional collapsing, header actions and a footer.',
    imports: ['Panel'],
    examples: [
      { title: 'Basic', layout: 'block', code: `<Panel title="Account" subtitle="Manage your profile" icon={<Icon name="person" />} footer={<Button size="sm">Save</Button>}>
  <Stack spacing={3}><Input label="Name" fullWidth /><Input label="Email" fullWidth /></Stack>
</Panel>` },
      { title: 'Toggleable', layout: 'block', code: `<Stack spacing={2}>
  <Panel title="Open by default" toggleable>Panel content that can be collapsed.</Panel>
  <Panel title="Collapsed by default" toggleable defaultCollapsed variant="filled">Hidden until expanded.</Panel>
</Stack>` },
      { title: 'Controlled with header actions', layout: 'block', code: `() => {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <Panel variant="elevated" title="Notifications" toggleable collapsed={collapsed} onToggle={setCollapsed}
      headerActions={<Badge count={3} color="primary" />}>
      You have 3 new notifications.
    </Panel>
  );
}` },
    ],
    api: [{ name: 'Panel', description: htmlNote, props: [
      p('title / subtitle', 'ReactNode', undefined, 'Header text.'),
      p('icon', 'ReactNode', undefined, 'Header icon.'),
      p('headerActions', 'ReactNode', undefined, 'Elements at the end of the header.'),
      p('footer', 'ReactNode', undefined, 'Footer content.'),
      p('toggleable', 'boolean', 'false', 'Header becomes a button that collapses the body.'),
      p('collapsed / defaultCollapsed', 'boolean', 'false', 'Collapsed state (controlled / initial).'),
      p('onToggle', '(collapsed: boolean) => void', undefined, 'Called when toggled.'),
      p('variant', "'outlined' | 'filled' | 'elevated'", "'outlined'", 'Surface style.'),
    ] }],
    accessibility: ['The toggle is a button with `aria-expanded` and `aria-controls`. Collapsed content is removed from the tab order and hidden from screen readers.'],
  },
  {
    slug: 'accordion',
    title: 'Accordion',
    group: 'Data Display',
    description: 'Vertically stacked sections that expand and collapse. Single or multiple open at a time, with four visual styles.',
    imports: ['Accordion', 'AccordionItem'],
    examples: [
      { title: 'Single (default)', layout: 'block', code: `<Accordion defaultValue={['a']}>
  <AccordionItem value="a" title="What is TonalKit?">A Material Design 3 component library for React.</AccordionItem>
  <AccordionItem value="b" title="Can I customise the theme?">Yes — see the Theming guide.</AccordionItem>
  <AccordionItem value="c" title="Is it accessible?">Keyboard, focus and ARIA support are built in.</AccordionItem>
</Accordion>` },
      { title: 'Multiple', layout: 'block', code: `<Accordion type="multiple" defaultValue={['a', 'b']}>
  <AccordionItem value="a" title="Shipping" icon={<Icon name="download" />}>Ships in 2–3 days.</AccordionItem>
  <AccordionItem value="b" title="Returns" icon={<Icon name="upload" />} subtitle="30 day policy">Free returns within 30 days.</AccordionItem>
  <AccordionItem value="c" title="Disabled" disabled>Not available.</AccordionItem>
</Accordion>` },
      { title: 'Variants', layout: 'block', code: `<Stack spacing={4}>
  {['outlined', 'filled', 'elevated', 'flush'].map((v) => (
    <Accordion key={v} variant={v} defaultValue={['1']}>
      <AccordionItem value="1" title={v + ' — item one'}>Content one</AccordionItem>
      <AccordionItem value="2" title={v + ' — item two'}>Content two</AccordionItem>
    </Accordion>
  ))}
</Stack>` },
      { title: 'Controlled', layout: 'block', code: `() => {
  const [open, setOpen] = useState(['b']);
  return (
    <Stack spacing={2}>
      <Accordion value={open} onChange={setOpen} collapsible={false}>
        <AccordionItem value="a" title="Step A">Alpha</AccordionItem>
        <AccordionItem value="b" title="Step B">Bravo</AccordionItem>
      </Accordion>
      <span>Open: {JSON.stringify(open)}</span>
    </Stack>
  );
}` },
    ],
    api: [
      { name: 'Accordion', description: htmlNote, props: [
        p('type', "'single' | 'multiple'", "'single'", 'One open item at a time, or several.'),
        p('collapsible', 'boolean', 'true', 'In `single` mode, allow closing the open item.'),
        p('value / defaultValue', 'string[]', '[]', 'Values of the open items (controlled / initial).'),
        p('onChange', '(value: string[]) => void', undefined, 'Called with the open items.'),
        p('variant', "'outlined' | 'filled' | 'elevated' | 'flush'", "'outlined'", 'Visual style.'),
      ] },
      { name: 'AccordionItem', props: [
        p('value', 'string', undefined, 'Unique identifier.', true),
        p('title', 'ReactNode', undefined, 'Header text.', true),
        p('subtitle', 'ReactNode', undefined, 'Secondary header text.'),
        p('icon', 'ReactNode', undefined, 'Icon before the title.'),
        p('disabled', 'boolean', 'false', 'Disable the item.'),
      ] },
    ],
    accessibility: ['Each header is a `<button>` inside a heading with `aria-expanded` / `aria-controls`; the content is a labelled `region`.', 'Collapsed content is hidden from the tab order.'],
  },
];
