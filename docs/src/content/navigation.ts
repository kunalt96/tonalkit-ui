import { p, type DocPage } from './types';

const htmlNote = 'Also accepts all native HTML attributes of the rendered element, and forwards `ref`.';

export const navigationPages: DocPage[] = [
  {
    slug: 'tabs',
    title: 'Tabs',
    group: 'Navigation',
    description: 'Organise related content into views that people can switch between. Compose `Tabs`, `TabList`, `Tab` and `TabPanel`.',
    imports: ['Tabs', 'TabList', 'Tab', 'TabPanel'],
    examples: [
      { title: 'Basic', layout: 'block', code: `<Tabs defaultValue="overview">
  <TabList aria-label="Project sections">
    <Tab value="overview">Overview</Tab>
    <Tab value="activity">Activity</Tab>
    <Tab value="settings">Settings</Tab>
  </TabList>
  <TabPanel value="overview">Overview content</TabPanel>
  <TabPanel value="activity">Activity content</TabPanel>
  <TabPanel value="settings">Settings content</TabPanel>
</Tabs>` },
      { title: 'Icons and badges', layout: 'block', code: `<Tabs defaultValue="inbox">
  <TabList aria-label="Mail">
    <Tab value="inbox" icon={<Icon name="mail" />} badge={3}>Inbox</Tab>
    <Tab value="starred" icon={<Icon name="star" />}>Starred</Tab>
    <Tab value="trash" icon={<Icon name="delete" />} badge>Trash</Tab>
    <Tab value="off" disabled>Disabled</Tab>
  </TabList>
  <TabPanel value="inbox">3 unread messages</TabPanel>
  <TabPanel value="starred">Nothing starred yet</TabPanel>
  <TabPanel value="trash">Trash is empty</TabPanel>
</Tabs>` },
      { title: 'Secondary and full width', layout: 'block', code: `<Tabs defaultValue="a" variant="secondary" fullWidth>
  <TabList aria-label="Secondary">
    <Tab value="a">Details</Tab><Tab value="b">Reviews</Tab><Tab value="c">Related</Tab>
  </TabList>
  <TabPanel value="a">Details</TabPanel><TabPanel value="b">Reviews</TabPanel><TabPanel value="c">Related</TabPanel>
</Tabs>` },
      { title: 'Controlled and scrollable', layout: 'block', code: `() => {
  const [v, setV] = useState('t3');
  return (
    <Tabs value={v} onChange={setV}>
      <TabList aria-label="Many tabs" style={{ maxWidth: 360 }}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <Tab key={n} value={'t' + n}>Tab number {n}</Tab>)}
      </TabList>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <TabPanel key={n} value={'t' + n}>Panel {n} (selected: {v})</TabPanel>)}
    </Tabs>
  );
}` },
    ],
    api: [
      { name: 'Tabs', description: htmlNote, props: [
        p('value / defaultValue', 'string', undefined, 'Selected tab (controlled / initial).'),
        p('onChange', '(value: string) => void', undefined, 'Called when the selection changes.'),
        p('variant', "'primary' | 'secondary'", "'primary'", 'Short rounded indicator, or a full-width underline.'),
        p('fullWidth', 'boolean', 'false', 'Tabs share the width equally.'),
      ] },
      { name: 'TabList', description: 'Container with `role="tablist"`. Give it an `aria-label`.', props: [] },
      { name: 'Tab', props: [
        p('value', 'string', undefined, 'Links the tab to its panel.', true),
        p('icon', 'ReactNode', undefined, 'Icon next to the label.'),
        p('badge', 'number | boolean', undefined, 'Count, or `true` for a dot.'),
        p('disabled', 'boolean', 'false', 'Disable the tab.'),
      ] },
      { name: 'TabPanel', props: [
        p('value', 'string', undefined, 'Matches a `Tab`.', true),
        p('keepMounted', 'boolean', 'false', 'Keep inactive panels in the DOM (hidden).'),
      ] },
    ],
    accessibility: ['Follows the WAI-ARIA tabs pattern: `tablist`, `tab`, `tabpanel`, `aria-selected`, `aria-controls`.', 'Roving tabindex: Tab enters the list, Arrow keys move (and activate), Home/End jump to the ends. Arrow direction flips in RTL.'],
  },
  {
    slug: 'breadcrumb',
    title: 'Breadcrumb',
    group: 'Navigation',
    description: 'Shows where the user is in a hierarchy and lets them jump back up. Long trails collapse into an expandable “…”.',
    imports: ['Breadcrumb'],
    examples: [
      { title: 'Basic', layout: 'block', code: `<Breadcrumb items={[
  { label: 'Home', href: '#', icon: <Icon name="home" /> },
  { label: 'Products', href: '#' },
  { label: 'Shoes', href: '#' },
  { label: 'Trail runner' },
]} />` },
      { title: 'Collapsed', description: 'Click “…” to reveal the hidden items.', layout: 'block', code: `<Breadcrumb maxItems={3} items={[
  { label: 'Home', href: '#' }, { label: 'Library', href: '#' }, { label: 'Data', href: '#' }, { label: 'Reports', href: '#' }, { label: 'Q4 summary' },
]} />` },
      { title: 'Custom separator', layout: 'block', code: `<Breadcrumb separator="/" items={[{ label: 'Docs', href: '#' }, { label: 'Guides', href: '#' }, { label: 'Theming' }]} />` },
    ],
    api: [{ name: 'Breadcrumb', description: htmlNote, props: [
      p('items', 'BreadcrumbItem[]', undefined, 'Trail. The last item is the current page.', true),
      p('separator', 'ReactNode', 'chevron icon', 'Separator between items.'),
      p('maxItems', 'number', undefined, 'Collapse middle items when there are more than this many.'),
      p('itemsBeforeCollapse', 'number', '1', 'Items kept before “…”.'),
      p('itemsAfterCollapse', 'number', '2', 'Items kept after “…”.'),
    ] }, { name: 'BreadcrumbItem', props: [
      p('label', 'ReactNode', undefined, 'Text.', true),
      p('href', 'string', undefined, 'Link target.'),
      p('icon', 'ReactNode', undefined, 'Leading icon.'),
      p('onClick', '(event) => void', undefined, 'Click handler (e.g. for client-side routing).'),
    ] }],
    accessibility: ['A `<nav aria-label="Breadcrumb">` with an ordered list; the last item has `aria-current="page"`.', 'The collapse button is labelled “Show hidden pages”.'],
  },
  {
    slug: 'pagination',
    title: 'Pagination',
    group: 'Navigation',
    description: 'Page navigation with smart ellipsis, optional first/last buttons and three visual variants. The `usePagination` hook gives you the logic only.',
    imports: ['Pagination', 'usePagination'],
    examples: [
      { title: 'Basic', code: `() => {
  const [page, setPage] = useState(1);
  return <Stack spacing={2} alignItems="flex-start"><Pagination count={12} page={page} onChange={setPage} /><span>Page {page}</span></Stack>;
}`, layout: 'block' },
      { title: 'Variants', layout: 'column', code: `<>
  <Pagination count={8} defaultPage={3} variant="text" />
  <Pagination count={8} defaultPage={3} variant="outlined" />
  <Pagination count={8} defaultPage={3} variant="tonal" shape="square" />
</>` },
      { title: 'Sizes and first/last', layout: 'column', code: `<>
  <Pagination count={30} defaultPage={15} size="sm" showFirstLast />
  <Pagination count={30} defaultPage={15} siblingCount={2} boundaryCount={2} />
  <Pagination count={30} defaultPage={15} size="lg" disabled />
</>` },
      { title: 'usePagination (headless)', layout: 'block', code: `() => {
  const [page, setPage] = useState(5);
  const items = usePagination({ count: 20, page });
  return (
    <Stack direction="row" spacing={1} wrap>
      {items.map((it, i) => (
        <Button key={i} size="sm" variant={it === page ? 'filled' : 'outlined'} onClick={() => typeof it === 'number' ? setPage(it) : it === 'next' ? setPage(page + 1) : it === 'prev' ? setPage(page - 1) : null}>
          {String(it).replace('-ellipsis', '…')}
        </Button>
      ))}
    </Stack>
  );
}` },
    ],
    api: [
      { name: 'Pagination', description: htmlNote, props: [
        p('count', 'number', undefined, 'Total pages.', true),
        p('page / defaultPage', 'number', '1', 'Current page, 1-based (controlled / initial).'),
        p('onChange', '(page: number) => void', undefined, 'Called when the page changes.'),
        p('siblingCount', 'number', '1', 'Pages shown beside the current page.'),
        p('boundaryCount', 'number', '1', 'Pages always shown at both ends.'),
        p('showFirstLast', 'boolean', 'false', 'Show first/last buttons.'),
        p('variant', "'text' | 'outlined' | 'tonal'", "'text'", 'Visual style.'),
        p('size', "'sm' | 'md' | 'lg'", "'md'", '32 / 40 / 48px.'),
        p('shape', "'round' | 'square'", "'round'", 'Item shape.'),
        p('disabled', 'boolean', 'false', 'Disable all items.'),
      ] },
      { name: 'usePagination', props: [
        p('options', '{ count, page, siblingCount?, boundaryCount?, showFirstLast? }', undefined, 'Returns `PaginationItem[]`: numbers, `"prev" | "next" | "first" | "last"`, and `"start-ellipsis" | "end-ellipsis"`.'),
      ] },
    ],
    accessibility: ['A `<nav aria-label="Pagination">`; the current page has `aria-current="page"`; every button has an accessible name (“Page 3”, “Next page”).'],
  },
  {
    slug: 'stepper',
    title: 'Stepper',
    group: 'Navigation',
    description: 'Shows progress through a sequence of steps, horizontally or vertically, with completed, active and error states.',
    imports: ['Stepper'],
    examples: [
      { title: 'Horizontal', layout: 'block', code: `() => {
  const [step, setStep] = useState(1);
  const steps = [{ label: 'Account' }, { label: 'Profile' }, { label: 'Review', optional: true }, { label: 'Done' }];
  return (
    <Stack spacing={3}>
      <Stepper steps={steps} activeStep={step} onStepClick={setStep} />
      <Stack direction="row" spacing={2}>
        <Button variant="outlined" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
        <Button disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>Next</Button>
      </Stack>
    </Stack>
  );
}` },
      { title: 'Vertical with content', layout: 'block', code: `() => {
  const [step, setStep] = useState(0);
  const body = (text, last) => (
    <Stack spacing={2} style={{ paddingBottom: 8 }}>
      <span>{text}</span>
      <Stack direction="row" spacing={1}>
        <Button size="sm" onClick={() => setStep(step + 1)}>{last ? 'Finish' : 'Continue'}</Button>
        {step > 0 ? <Button size="sm" variant="text" onClick={() => setStep(step - 1)}>Back</Button> : null}
      </Stack>
    </Stack>
  );
  return (
    <Stepper orientation="vertical" activeStep={step} steps={[
      { label: 'Choose a plan', description: 'Free, Pro or Team', content: body('Pick the plan that fits your needs.') },
      { label: 'Payment', content: body('Enter your payment details.') },
      { label: 'Confirm', content: body('Review and confirm your order.', true) },
    ]} />
  );
}` },
      { title: 'Error and alternative label', layout: 'block', code: `<Stepper alternativeLabel activeStep={2} steps={[
  { label: 'Cart' }, { label: 'Shipping' }, { label: 'Payment', error: true, description: 'Card declined' }, { label: 'Confirmation' },
]} />` },
    ],
    api: [
      { name: 'Stepper', description: htmlNote, props: [
        p('steps', 'StepConfig[]', undefined, 'The steps.', true),
        p('activeStep', 'number', undefined, 'Zero-based index of the current step.', true),
        p('orientation', "'horizontal' | 'vertical'", "'horizontal'", 'Layout direction.'),
        p('onStepClick', '(index: number) => void', undefined, 'Makes steps clickable.'),
        p('linear', 'boolean', 'true', 'Only completed steps and the active step are clickable.'),
        p('alternativeLabel', 'boolean', 'false', 'Labels below the indicators (horizontal).'),
      ] },
      { name: 'StepConfig', props: [
        p('label', 'ReactNode', undefined, 'Step title.', true),
        p('description', 'ReactNode', undefined, 'Text under the title.'),
        p('optional', 'boolean', 'false', 'Shows “Optional”.'),
        p('error', 'boolean', 'false', 'Error state.'),
        p('completed', 'boolean', 'auto', 'Force the completed state.'),
        p('icon', 'ReactNode', undefined, 'Custom indicator content.'),
        p('content', 'ReactNode', undefined, 'Vertical only: content shown under the active step.'),
        p('disabled', 'boolean', 'false', 'Not clickable.'),
      ] },
    ],
    accessibility: ['An ordered list; the active step has `aria-current="step"`. Clickable steps are buttons.'],
  },
  {
    slug: 'navbar',
    title: 'Navbar',
    group: 'Navigation',
    description: 'Top app bar with a brand, navigation links and action slots. Links collapse below 840px, where a menu button can open a Sidebar drawer.',
    imports: ['Navbar'],
    examples: [
      { title: 'Basic', layout: 'block', code: `<Navbar bordered brand={<><Icon name="dashboard" />Acme</>} links={[
  { label: 'Home', href: '#', active: true }, { label: 'Products', href: '#' }, { label: 'Pricing', href: '#' },
]} actions={<><Button variant="text" size="sm">Sign in</Button><Button size="sm">Sign up</Button></>} />` },
      { title: 'With icon actions and menu button', description: 'Narrow the window below 840px to see links hide and the menu button appear.', layout: 'block', code: `() => {
  const [n, setN] = useState(0);
  return (
    <Navbar onMenuClick={() => setN(n + 1)} bordered title="Dashboard" links={[{ label: 'Overview', href: '#', active: true }, { label: 'Reports', href: '#' }]}
      actions={<>
        <Badge count={3}><Button iconOnly variant="text" aria-label="Notifications"><Icon name="notifications" /></Button></Badge>
        <Avatar name="Ada Lovelace" size="sm" />
      </>} />
  );
}` },
      { title: 'Variants', layout: 'column', code: `<>
  <Navbar variant="primary" brand="Primary bar" actions={<Button iconOnly variant="text" aria-label="Search" style={{ color: 'inherit' }}><Icon name="search" /></Button>} style={{ borderRadius: 12 }} />
  <Navbar variant="surface" bordered brand="Surface bar" />
  <Navbar variant="transparent" brand="Transparent bar" />
</>` },
    ],
    api: [{ name: 'Navbar', description: htmlNote, props: [
      p('brand', 'ReactNode', undefined, 'Logo or product name.'),
      p('title', 'ReactNode', undefined, 'Page title.'),
      p('links', 'NavbarLink[]', undefined, 'Primary links, shown from 840px.'),
      p('actions', 'ReactNode', undefined, 'Right side: icon buttons, avatar, search…'),
      p('onMenuClick', '() => void', undefined, 'Shows a menu button below 840px.'),
      p('position', "'static' | 'sticky' | 'fixed'", "'static'", 'CSS position.'),
      p('variant', "'surface' | 'primary' | 'transparent'", "'surface'", 'Background treatment.'),
      p('elevateOnScroll', 'boolean', 'false', 'Add a shadow once the page scrolls.'),
      p('bordered', 'boolean', 'false', 'Always show the bottom border.'),
    ] }, { name: 'NavbarLink', props: [
      p('label', 'ReactNode', undefined, 'Text.', true),
      p('href', 'string', undefined, 'Link target.'),
      p('active', 'boolean', 'false', 'Marks the current page (`aria-current="page"`).'),
      p('icon', 'ReactNode', undefined, 'Leading icon.'),
      p('onClick', '(event) => void', undefined, 'Click handler.'),
      p('disabled', 'boolean', 'false', 'Disable the link.'),
    ] }],
    accessibility: ['Rendered as `<header>` with a `<nav aria-label="Primary">`. The menu button is labelled “Open menu”.'],
  },
  {
    slug: 'sidebar',
    title: 'Sidebar',
    group: 'Navigation',
    description: 'Vertical navigation: permanent, collapsible to an icon rail, or a temporary drawer. Supports headings, dividers, badges and nested items.',
    imports: ['Sidebar'],
    examples: [
      { title: 'Permanent with nesting', layout: 'block', code: `() => {
  const [active, setActive] = useState('dashboard');
  const items = [
    { id: 'dashboard', label: 'Dashboard', icon: <Icon name="dashboard" /> },
    { id: 'inbox', label: 'Inbox', icon: <Icon name="mail" />, badge: 12 },
    { id: 'h1', heading: true, label: 'Workspace' },
    { id: 'projects', label: 'Projects', icon: <Icon name="folder" />, children: [
      { id: 'p1', label: 'Website' }, { id: 'p2', label: 'Mobile app' }, { id: 'p3', label: 'Design system' },
    ] },
    { id: 'div', divider: true },
    { id: 'settings', label: 'Settings', icon: <Icon name="settings" /> },
    { id: 'off', label: 'Disabled', icon: <Icon name="delete" />, disabled: true },
  ];
  return <div style={{ height: 460, display: 'flex' }}><Sidebar items={items} activeId={active} onSelect={(id) => setActive(id)} width={260} header="Acme Inc." footer="v1.0.0" /></div>;
}` },
      { title: 'Collapsible to a rail', description: 'The toggle collapses to icons only; labels appear as tooltips.', layout: 'block', code: `() => {
  const [active, setActive] = useState('home');
  const items = [
    { id: 'home', label: 'Home', icon: <Icon name="home" /> },
    { id: 'mail', label: 'Messages', icon: <Icon name="mail" />, badge: 3 },
    { id: 'star', label: 'Favorites', icon: <Icon name="star" /> },
    { id: 'settings', label: 'Settings', icon: <Icon name="settings" /> },
  ];
  return <div style={{ height: 380, display: 'flex' }}><Sidebar collapsible items={items} activeId={active} onSelect={(id) => setActive(id)} header="Menu" /></div>;
}` },
      { title: 'Temporary drawer', description: 'An overlay with a scrim, focus trap and Escape to close — ideal for mobile (pair with Navbar `onMenuClick`).', code: `() => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  return (
    <>
      <Button onClick={() => setOpen(true)} startIcon={<Icon name="menu" />}>Open drawer</Button>
      <Sidebar variant="temporary" open={open} onClose={() => setOpen(false)} activeId={active} onSelect={(id) => setActive(id)} header="Navigation"
        items={[{ id: 'home', label: 'Home', icon: <Icon name="home" /> }, { id: 'mail', label: 'Mail', icon: <Icon name="mail" />, badge: 2 }, { id: 'settings', label: 'Settings', icon: <Icon name="settings" /> }]} />
    </>
  );
}` },
    ],
    api: [
      { name: 'Sidebar', description: htmlNote, props: [
        p('items', 'SidebarItem[]', undefined, 'Navigation items.', true),
        p('activeId', 'string', undefined, 'Id of the active item.'),
        p('onSelect', '(id, item, event) => void', undefined, 'Called when an item is chosen.'),
        p('collapsed / defaultCollapsed', 'boolean', 'false', 'Icon-rail mode (controlled / initial).'),
        p('onCollapsedChange', '(collapsed: boolean) => void', undefined, 'Called by the built-in toggle.'),
        p('collapsible', 'boolean', 'false', 'Show a built-in toggle button.'),
        p('header / footer', 'ReactNode', undefined, 'Top and bottom areas.'),
        p('variant', "'permanent' | 'temporary'", "'permanent'", 'In-layout panel or overlay drawer.'),
        p('open / onClose', 'boolean / () => void', undefined, 'Temporary variant: visibility and close handler.'),
        p('width', 'number', '280', 'Expanded width in px.'),
        p('dense', 'boolean', 'false', 'Compact 40px items instead of 56px, for long lists.'),
        p('aria-label', 'string', "'Main navigation'", 'Name of the navigation landmark.'),
      ] },
      { name: 'SidebarItem', props: [
        p('id', 'string', undefined, 'Unique id.', true),
        p('label', 'ReactNode', undefined, 'Text.'),
        p('icon', 'ReactNode', undefined, 'Icon (required for the collapsed rail).'),
        p('href', 'string', undefined, 'Renders a link.'),
        p('badge', 'number | string', undefined, 'Count at the end (dot on the icon when collapsed).'),
        p('children', 'SidebarItem[]', undefined, 'Nested items.'),
        p('heading / divider', 'boolean', undefined, 'Render a section heading or a divider.'),
        p('disabled', 'boolean', 'false', 'Disable the item.'),
      ] },
    ],
    accessibility: ['A `<nav>` landmark with `aria-current="page"` on the active item; expandable items use `aria-expanded`.', 'The temporary drawer is a modal dialog: focus is trapped, Escape closes it and focus returns to the opener.'],
  },
  {
    slug: 'tree-view',
    title: 'TreeView',
    group: 'Navigation',
    description: 'Recursive hierarchical tree for nested lists, file explorers and VS Code-style sidebars. Supports custom icons, indent guides, controlled state and keyboard navigation.',
    imports: ['TreeView'],
    examples: [
      { title: 'Basic nested tree', layout: 'block', code: `() => {
  const [selected, setSelected] = useState('app');
  const items = [
    {
      id: 'src',
      label: 'src',
      children: [
        {
          id: 'components',
          label: 'components',
          children: [
            { id: 'button', label: 'Button.tsx' },
            { id: 'tree', label: 'TreeView.tsx' },
          ],
        },
        { id: 'app', label: 'App.tsx' },
        { id: 'main', label: 'main.tsx' },
      ],
    },
    { id: 'pkg', label: 'package.json' },
    { id: 'readme', label: 'README.md' },
  ];
  return (
    <div style={{ maxWidth: 320 }}>
      <TreeView items={items} defaultExpandedIds={['src', 'components']} selectedId={selected} onSelect={(id) => setSelected(id)} />
    </div>
  );
}` },
      { title: 'VS Code-style explorer sidebar', description: 'Use `variant="compact"`, `showDefaultIcons` and `showLines` inside a Panel for an IDE-style file explorer.', layout: 'block', code: `() => {
  const [selected, setSelected] = useState('index');
  const files = [
    {
      id: 'packages',
      label: 'packages',
      children: [
        {
          id: 'react',
          label: 'react',
          children: [
            { id: 'index', label: 'index.ts', badge: 'TS' },
            { id: 'styles', label: 'styles.css', badge: 'CSS' },
          ],
        },
      ],
    },
    {
      id: 'docs',
      label: 'docs',
      children: [
        { id: 'getting-started', label: 'GettingStarted.tsx' },
        { id: 'theming', label: 'Theming.tsx' },
      ],
    },
    { id: 'tsconfig', label: 'tsconfig.json', disabled: true },
  ];
  return (
    <Panel title="EXPLORER" style={{ maxWidth: 300 }}>
      <TreeView
        variant="compact"
        showDefaultIcons
        showLines
        defaultExpandAll
        items={files}
        selectedId={selected}
        onSelect={(id) => setSelected(id)}
      />
    </Panel>
  );
}` },
      { title: 'Custom icons and renderLabel', description: 'Pass `icon` / `expandedIcon` per node, or use `renderLabel` to customise how each row renders.', layout: 'block', code: `() => {
  const items = [
    {
      id: 'workspace',
      label: 'Workspace',
      icon: <Icon name="folder" size={18} style={{ color: 'var(--tk-color-primary)' }} />,
      children: [
        { id: 'inbox', label: 'Inbox', icon: <Icon name="mail" size={18} />, badge: 4 },
        { id: 'starred', label: 'Starred', icon: <Icon name="star" size={18} style={{ color: 'var(--tk-color-warning)' }} /> },
        { id: 'settings', label: 'Settings', icon: <Icon name="settings" size={18} /> },
      ],
    },
  ];
  return (
    <div style={{ maxWidth: 320 }}>
      <TreeView
        items={items}
        defaultExpandAll
        showLines={false}
        renderLabel={(item, { selected }) => (
          <span style={{ fontWeight: selected ? 600 : 400 }}>{item.label}</span>
        )}
      />
    </div>
  );
}` },
      { title: 'Controlled expansion', layout: 'block', code: `() => {
  const [expanded, setExpanded] = useState(['a']);
  const items = [
    { id: 'a', label: 'Node A', children: [{ id: 'a1', label: 'Child A1' }, { id: 'a2', label: 'Child A2' }] },
    { id: 'b', label: 'Node B', children: [{ id: 'b1', label: 'Child B1' }] },
  ];
  return (
    <Stack spacing={2} style={{ maxWidth: 320 }}>
      <Stack direction="row" spacing={2}>
        <Button size="sm" variant="tonal" onClick={() => setExpanded(['a', 'b'])}>Expand all</Button>
        <Button size="sm" variant="outlined" onClick={() => setExpanded([])}>Collapse all</Button>
      </Stack>
      <TreeView items={items} expandedIds={expanded} onExpandedChange={(ids) => setExpanded(ids)} />
    </Stack>
  );
}` },
    ],
    api: [
      { name: 'TreeView', description: htmlNote, props: [
        p('items', 'TreeItem<T>[]', undefined, 'Hierarchical tree data (supports arbitrary nesting).', true),
        p('selectedId / defaultSelectedId', 'string', undefined, 'Selected node id (controlled / initial).'),
        p('onSelect', '(id, item, event) => void', undefined, 'Called when a node is selected.'),
        p('expandedIds / defaultExpandedIds', 'string[]', '[]', 'Expanded node ids (controlled / initial).'),
        p('onExpandedChange', '(expandedIds, item) => void', undefined, 'Called when a node is expanded or collapsed.'),
        p('defaultExpandAll', 'boolean', 'false', 'Expand all parent nodes initially when `expandedIds` and `defaultExpandedIds` are omitted.'),
        p('variant', "'default' | 'compact'", "'default'", 'Standard spacing or compact IDE/sidebar density.'),
        p('showLines', 'boolean', 'true', 'Show vertical indent guide lines.'),
        p('showDefaultIcons', 'boolean', 'false', 'Show built-in folder/file icons when an item omits `icon`.'),
        p('indent', 'number', '16', 'Indentation per nesting level in px.'),
        p('expandIcon', 'ReactNode', 'chevron-right icon', 'Custom expand/collapse indicator.'),
        p('renderLabel', '(item, state) => ReactNode', undefined, 'Custom renderer for the label area.'),
        p('aria-label', 'string', "'Tree view'", 'Accessible name for the tree.'),
      ] },
      { name: 'TreeItem<T>', props: [
        p('id', 'string', undefined, 'Unique node id.', true),
        p('label', 'ReactNode', undefined, 'Display label.', true),
        p('icon', 'ReactNode', undefined, 'Custom leading icon.'),
        p('expandedIcon', 'ReactNode', undefined, 'Custom icon shown when expanded.'),
        p('badge', 'ReactNode', undefined, 'Trailing badge or metadata.'),
        p('href', 'string', undefined, 'Renders a link when the node has no children.'),
        p('disabled', 'boolean', 'false', 'Disable selection and toggling.'),
        p('children', 'TreeItem<T>[]', undefined, 'Nested child nodes (recursive).'),
        p('data', 'T', undefined, 'Optional custom payload attached to the node.'),
      ] },
    ],
    accessibility: [
      'Uses WAI-ARIA `role="tree"`, `role="treeitem"` and `role="group"` with `aria-expanded`, `aria-selected` and `aria-disabled`.',
      'Full keyboard navigation: `ArrowDown` / `ArrowUp` move between visible nodes, `ArrowRight` expands or enters a group, `ArrowLeft` collapses or moves to the parent, and `Home` / `End` jump to the first/last visible node.',
    ],
  },
];
