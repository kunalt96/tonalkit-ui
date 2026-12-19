import { p, type DocPage } from './types';

const htmlNote = 'Also accepts all native HTML attributes of the rendered element, and forwards `ref`.';
const placement = "'top' | 'bottom' | 'left' | 'right' (+ '-start' | '-end')";

export const overlayPages: DocPage[] = [
  {
    slug: 'modal',
    title: 'Modal',
    group: 'Surfaces & Overlays',
    description: 'A blocking overlay panel. Use it as a flexible container; for the standard icon + title + actions layout use Dialog. Traps focus, locks page scroll and restores focus on close.',
    imports: ['Modal'],
    examples: [
      { title: 'Basic', code: `() => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open modal</Button>
      <Modal open={open} onClose={() => setOpen(false)} aria-label="Example modal">
        <div style={{ padding: 24 }}>
          <h2 style={{ margin: '0 0 8px', font: 'var(--tk-type-headline-small)' }}>Custom content</h2>
          <p style={{ margin: '0 0 16px' }}>A modal can contain anything — forms, media, wizards.</p>
          <Input label="Your name" fullWidth />
          <Stack direction="row" spacing={2} justifyContent="flex-end" style={{ marginTop: 24 }}>
            <Button variant="text" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={() => setOpen(false)}>Save</Button>
          </Stack>
        </div>
      </Modal>
    </>
  );
}` },
      { title: 'Sizes', code: `() => {
  const [size, setSize] = useState(null);
  return (
    <>
      {['sm', 'md', 'lg', 'fullscreen'].map((s) => <Button key={s} variant="outlined" onClick={() => setSize(s)}>{s}</Button>)}
      <Modal open={!!size} size={size || 'md'} onClose={() => setSize(null)} aria-label="Sized modal">
        <div style={{ padding: 24, display: 'grid', gap: 16 }}>
          <b style={{ font: 'var(--tk-type-title-large)' }}>Size: {size}</b>
          <span>Resize the window or try another size.</span>
          <div><Button onClick={() => setSize(null)}>Close</Button></div>
        </div>
      </Modal>
    </>
  );
}` },
      { title: 'Persistent (no backdrop / Esc dismiss)', code: `() => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(true)}>Open persistent</Button>
      <Modal open={open} closeOnBackdrop={false} closeOnEsc={false} aria-label="Persistent modal">
        <div style={{ padding: 24, display: 'grid', gap: 16 }}>
          <span>You must press the button to close this.</span>
          <div><Button onClick={() => setOpen(false)}>I understand</Button></div>
        </div>
      </Modal>
    </>
  );
}` },
    ],
    api: [{ name: 'Modal', description: htmlNote, props: [
      p('open', 'boolean', undefined, 'Whether the modal is shown.', true),
      p('onClose', '() => void', undefined, 'Called on Escape or backdrop click.'),
      p('size', "'sm' | 'md' | 'lg' | 'xl' | 'fullscreen'", "'md'", 'Max width 400 / 560 / 800 / 1100px, or full viewport.'),
      p('closeOnBackdrop', 'boolean', 'true', 'Close when the backdrop is pressed.'),
      p('closeOnEsc', 'boolean', 'true', 'Close on Escape (top-most modal only).'),
      p('role', "'dialog' | 'alertdialog'", "'dialog'", 'ARIA role.'),
      p('backdropClassName', 'string', undefined, 'Class for the dimmed backdrop.'),
    ] }],
    accessibility: ['`role="dialog"` with `aria-modal`. Provide `aria-label` or `aria-labelledby`.', 'Focus moves into the panel on open, is trapped while open and returns to the trigger on close. Elements with `data-tk-autofocus` receive initial focus.', 'Page scrolling is locked while open (reference counted for stacked modals).'],
  },
  {
    slug: 'dialog',
    title: 'Dialog',
    group: 'Surfaces & Overlays',
    description: 'The standard Material dialog: optional hero icon, title, supporting text, body content and action buttons. Built on Modal.',
    imports: ['Dialog'],
    examples: [
      { title: 'Basic', code: `() => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Discard draft?" description="Your changes will be lost if you leave now."
        actions={<><Button variant="text" onClick={() => setOpen(false)}>Cancel</Button><Button variant="text" onClick={() => setOpen(false)}>Discard</Button></>} />
    </>
  );
}` },
      { title: 'With icon (centered)', code: `() => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button color="error" variant="tonal" startIcon={<Icon name="delete" />} onClick={() => setOpen(true)}>Delete account</Button>
      <Dialog open={open} onClose={() => setOpen(false)} icon={<Icon name="delete" />} title="Delete this account?" description="This permanently removes your data and cannot be undone."
        actions={<><Button variant="text" onClick={() => setOpen(false)}>Keep</Button><Button color="error" onClick={() => setOpen(false)}>Delete</Button></>} />
    </>
  );
}` },
      { title: 'Alert dialog', description: 'Interrupts the user; it does not close on backdrop click and uses `role="alertdialog"`.', code: `() => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outlined" onClick={() => setOpen(true)}>Session expired</Button>
      <Dialog open={open} variant="alert" icon={<Icon name="warning" />} title="Session expired" description="Please sign in again to continue." actions={<Button onClick={() => setOpen(false)}>Sign in</Button>} />
    </>
  );
}` },
      { title: 'With a form', code: `() => {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <Button onClick={() => setOpen(true)} startIcon={<Icon name="add" />}>New project</Button>
      <Dialog open={open} onClose={() => setOpen(false)} size="md" title="Create project"
        actions={<><Button variant="text" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => { setOpen(false); toast.success('Project created'); }}>Create</Button></>}>
        <Stack spacing={3} style={{ paddingTop: 8 }}>
          <Input label="Project name" fullWidth />
          <Textarea label="Description" fullWidth minRows={2} />
          <Checkbox label="Make it private" defaultChecked />
        </Stack>
      </Dialog>
    </>
  );
}` },
    ],
    api: [{ name: 'Dialog', description: 'Extends all `Modal` props.', props: [
      p('open', 'boolean', undefined, 'Whether the dialog is shown.', true),
      p('onClose', '() => void', undefined, 'Called on Escape / backdrop click.'),
      p('title', 'ReactNode', undefined, 'Headline (`aria-labelledby`).'),
      p('description', 'ReactNode', undefined, 'Supporting text (`aria-describedby`).'),
      p('icon', 'ReactNode', undefined, 'Hero icon; centers the header.'),
      p('actions', 'ReactNode', undefined, 'Action buttons, right-aligned.'),
      p('variant', "'basic' | 'alert'", "'basic'", '`alert` uses `alertdialog` and ignores backdrop clicks.'),
      p('size', "'sm' | 'md' | 'lg' | 'xl' | 'fullscreen'", "'sm'", 'Width.'),
    ] }],
    accessibility: ['Title and description are wired to `aria-labelledby` / `aria-describedby`.', 'Same focus management as `Modal`. Put the safest action first in reading order and make destructive actions explicit.'],
  },
  {
    slug: 'tooltip',
    title: 'Tooltip',
    group: 'Surfaces & Overlays',
    description: 'A short hint that appears on hover or keyboard focus. Plain tooltips hold text; rich tooltips can have a title and actions.',
    imports: ['Tooltip'],
    examples: [
      { title: 'Basic', code: `<>
  <Tooltip content="Add to favorites"><Button iconOnly variant="outlined" aria-label="Favorite"><Icon name="favorite" /></Button></Tooltip>
  <Tooltip content="Download the file" placement="bottom"><Button variant="tonal" startIcon={<Icon name="download" />}>Download</Button></Tooltip>
</>` },
      { title: 'Placement', code: `<>
  {['top', 'right', 'bottom', 'left'].map((pl) => (
    <Tooltip key={pl} content={'Tooltip on ' + pl} placement={pl}><Button variant="outlined">{pl}</Button></Tooltip>
  ))}
</>`, minHeight: 120 },
      { title: 'Rich tooltip', code: `<Tooltip variant="rich" title="Storage" content="Remove unused files to free up space on your account." actions={<Button size="sm" variant="text">Manage</Button>} placement="bottom">
  <Button variant="outlined" startIcon={<Icon name="info" />}>Hover me</Button>
</Tooltip>`, minHeight: 140 },
      { title: 'Delay and disabled', code: `<>
  <Tooltip content="Appears instantly" delay={0}><Chip variant="assist">No delay</Chip></Tooltip>
  <Tooltip content="Slow to appear" delay={1000}><Chip variant="assist">1s delay</Chip></Tooltip>
  <Tooltip content="You will not see me" disabled><Chip variant="assist">Disabled</Chip></Tooltip>
</>` },
    ],
    api: [{ name: 'Tooltip', description: htmlNote.replace('rendered element', 'anchor `<span>`'), props: [
      p('content', 'ReactNode', undefined, 'Tooltip text or element.', true),
      p('children', 'ReactNode', undefined, 'The trigger element.', true),
      p('title', 'ReactNode', undefined, 'Heading for the `rich` variant.'),
      p('variant', "'plain' | 'rich'", "'plain'", 'Rich tooltips can hold a title and actions and stay open while hovered.'),
      p('actions', 'ReactNode', undefined, 'Buttons for the `rich` variant.'),
      p('placement', placement, "'top'", 'Preferred side; flips automatically when there is no room.'),
      p('delay', 'number', '300', 'Delay before showing (ms).'),
      p('disabled', 'boolean', 'false', 'Never show.'),
    ] }],
    accessibility: ['Shown on hover **and** keyboard focus; Escape dismisses it. The trigger gets `aria-describedby` while it is visible.', 'Do not hide essential information in a tooltip; icon-only buttons still need an `aria-label`.'],
  },
  {
    slug: 'popover',
    title: 'Popover',
    group: 'Surfaces & Overlays',
    description: 'A floating panel anchored to a trigger. It can contain any content — forms, menus, pickers. Opens on click or hover.',
    imports: ['Popover'],
    examples: [
      { title: 'Basic', minHeight: 220, code: `<Popover content={<div style={{ display: 'grid', gap: 12, width: 240 }}><b style={{ font: 'var(--tk-type-title-small)' }}>Quick settings</b><Checkbox label="Notifications" defaultChecked /><Checkbox label="Sound" /></div>}>
  <Button variant="tonal" startIcon={<Icon name="settings" />}>Settings</Button>
</Popover>` },
      { title: 'Placements', minHeight: 200, code: `<>
  {['top', 'bottom', 'left', 'right'].map((pl) => (
    <Popover key={pl} placement={pl} content={<span>Popover on the <b>{pl}</b></span>}>
      <Button variant="outlined">{pl}</Button>
    </Popover>
  ))}
</>` },
      { title: 'Controlled with a form', minHeight: 260, code: `() => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen} placement="bottom-start" content={
      <Stack spacing={2} style={{ width: 260 }}>
        <Input label="Email" size="sm" fullWidth />
        <Stack direction="row" spacing={1} justifyContent="flex-end">
          <Button size="sm" variant="text" onClick={() => setOpen(false)}>Cancel</Button>
          <Button size="sm" onClick={() => setOpen(false)}>Subscribe</Button>
        </Stack>
      </Stack>
    }>
      <Button endIcon={<Icon name="expand-more" />}>Newsletter</Button>
    </Popover>
  );
}` },
      { title: 'Hover trigger', minHeight: 160, code: `<Popover trigger="hover" content={<div style={{ width: 200 }}><b>Ada Lovelace</b><br />First computer programmer.</div>}>
  <Avatar name="Ada Lovelace" size="lg" />
</Popover>` },
    ],
    api: [{ name: 'Popover', description: htmlNote.replace('rendered element', 'panel element'), props: [
      p('content', 'ReactNode', undefined, 'Content of the panel.', true),
      p('children', 'ReactNode', undefined, 'Trigger element.', true),
      p('open / defaultOpen', 'boolean', 'false', 'Open state (controlled / initial).'),
      p('onOpenChange', '(open: boolean) => void', undefined, 'Called when it opens or closes.'),
      p('placement', placement, "'bottom-start'", 'Preferred position; flips if there is no room.'),
      p('offset', 'number', '8', 'Distance from the trigger in px.'),
      p('trigger', "'click' | 'hover'", "'click'", 'How it opens.'),
      p('closeOnOutsideClick', 'boolean', 'true', 'Close when pressing outside.'),
      p('closeOnEsc', 'boolean', 'true', 'Close on Escape and return focus to the trigger.'),
      p('anchorClassName', 'string', undefined, 'Class for the trigger wrapper.'),
    ] }],
    accessibility: ['The trigger gets `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`; the panel is `role="dialog"`.', 'Escape closes and returns focus to the trigger. The panel is positioned with automatic flipping and viewport clamping.'],
  },
  {
    slug: 'context-menu',
    title: 'Context Menu',
    group: 'Surfaces & Overlays',
    description: 'A custom menu that opens on a double right-click (default) or a single right-click over an area, or from the keyboard with the Menu key / Shift+F10.',
    imports: ['ContextMenu'],
    notes: ['By default the menu needs a **double right-click** (two right-clicks within 500 ms). The browser’s own context menu is suppressed inside the area. Use `trigger="right-click"` for the classic single right-click.'],
    examples: [
      { title: 'Double right-click', layout: 'block', code: `() => {
  const [last, setLast] = useState('—');
  return (
    <ContextMenu
      style={{ padding: 48, border: '2px dashed var(--tk-color-outline)', borderRadius: 16, textAlign: 'center', userSelect: 'none' }}
      tabIndex={0}
      items={[
        { label: 'Copy', icon: <Icon name="copy" />, shortcut: '⌘C', onSelect: () => setLast('Copy') },
        { label: 'Edit', icon: <Icon name="edit" />, shortcut: '⌘E', onSelect: () => setLast('Edit') },
        { label: 'Download', icon: <Icon name="download" />, onSelect: () => setLast('Download') },
        { divider: true },
        { label: 'Archive (disabled)', icon: <Icon name="folder" />, disabled: true },
        { label: 'Delete', icon: <Icon name="delete" />, danger: true, onSelect: () => setLast('Delete') },
      ]}
    >
      Right-click twice quickly anywhere in this box.<br />Last action: <b>{last}</b>
    </ContextMenu>
  );
}` },
      { title: 'Single right-click and headings', layout: 'block', code: `<ContextMenu
  trigger="right-click"
  tabIndex={0}
  style={{ padding: 40, border: '2px dashed var(--tk-color-outline)', borderRadius: 16, textAlign: 'center' }}
  items={[
    { heading: true, label: 'Insert' },
    { label: 'Image', icon: <Icon name="file" /> },
    { label: 'Table', icon: <Icon name="dashboard" /> },
    { divider: true },
    { heading: true, label: 'Other' },
    { label: 'Settings', icon: <Icon name="settings" /> },
  ]}
>
  Right-click once here.
</ContextMenu>` },
      { title: 'On a card', layout: 'block', code: `() => {
  const toast = useToast();
  return (
    <ContextMenu doubleClickDelay={700} items={[
      { label: 'Open', icon: <Icon name="folder" />, onSelect: () => toast.info('Opening…') },
      { label: 'Share', icon: <Icon name="upload" />, onSelect: () => toast.success('Link copied') },
      { label: 'Delete', icon: <Icon name="delete" />, danger: true, onSelect: () => toast.error('Deleted') },
    ]}>
      <Card variant="outlined" style={{ maxWidth: 320 }}>
        <CardHeader title="Quarterly report.pdf" subtitle="Double right-click for actions" avatar={<Avatar><Icon name="file" /></Avatar>} />
      </Card>
    </ContextMenu>
  );
}` },
    ],
    api: [
      { name: 'ContextMenu', description: htmlNote.replace('rendered element', 'wrapper element'), props: [
        p('items', 'ContextMenuItem[]', undefined, 'Menu entries.', true),
        p('trigger', "'double-right-click' | 'right-click'", "'double-right-click'", 'How the menu opens.'),
        p('doubleClickDelay', 'number', '500', 'Max ms between the two right-clicks.'),
        p('disabled', 'boolean', 'false', 'Disable the menu (native menu returns).'),
        p('onOpenChange', '(open: boolean) => void', undefined, 'Called when the menu opens or closes.'),
        p('as', 'ElementType', "'div'", 'Wrapper element.'),
      ] },
      { name: 'ContextMenuItem', props: [
        p('label', 'ReactNode', undefined, 'Text.'),
        p('icon', 'ReactNode', undefined, 'Leading icon.'),
        p('shortcut', 'string', undefined, 'Shortcut hint shown at the end.'),
        p('onSelect', '() => void', undefined, 'Called when chosen (menu closes first).'),
        p('disabled', 'boolean', 'false', 'Not selectable.'),
        p('danger', 'boolean', 'false', 'Destructive style.'),
        p('divider', 'boolean', 'false', 'Render a separator instead of an item.'),
        p('heading', 'boolean', 'false', 'Render a group heading.'),
      ] },
    ],
    accessibility: ['The menu is `role="menu"` with `menuitem` children. Arrow keys, Home/End move focus; Enter/Space select; Escape/Tab close and return focus.', 'Keyboard users open it with the Menu key or Shift+F10 on the focused area (make the area focusable with `tabIndex={0}`).', 'Because a double right-click is not discoverable, always offer the same actions elsewhere (e.g. a “more” button).'],
  },
  {
    slug: 'command-palette',
    title: 'CommandPalette',
    group: 'Surfaces & Overlays',
    description: 'VS Code-style command palette for quick navigation and workflow execution. Opens via `⌘K` / `Ctrl+K` (configurable) or any trigger button, with fuzzy search, grouped commands and nested sub-menus.',
    imports: ['CommandPalette'],
    examples: [
      { title: 'Button trigger and keyboard shortcut (⌘K / Ctrl+K)', description: 'Press `⌘K` / `Ctrl+K` anywhere or click the button to open.', code: `() => {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const items = [
    { id: 'home', label: 'Go to Home', description: 'Navigate to overview', group: 'Navigation', icon: <Icon name="home" />, shortcut: ['G', 'H'], onSelect: () => toast.info('Navigated to Home') },
    { id: 'settings', label: 'Open Settings', description: 'Workspace preferences', group: 'Navigation', icon: <Icon name="settings" />, shortcut: ['⌘', ','], onSelect: () => toast.info('Opened Settings') },
    { id: 'new-file', label: 'Create New File', group: 'Actions', icon: <Icon name="add" />, keywords: ['create', 'add'], shortcut: ['⌘', 'N'], onSelect: () => toast.success('New file created') },
    { id: 'upload', label: 'Upload Assets', group: 'Actions', icon: <Icon name="upload" />, onSelect: () => toast.info('Upload started') },
    { id: 'delete', label: 'Delete Workspace', group: 'Danger', icon: <Icon name="delete" />, disabled: true },
  ];
  return (
    <>
      <Button variant="tonal" startIcon={<Icon name="search" />} onClick={() => setOpen(true)}>Open Command Palette (⌘K)</Button>
      <CommandPalette open={open} onOpenChange={setOpen} items={items} />
    </>
  );
}` },
      { title: 'Nested workflows (drill-down)', description: 'Items with `children` drill down into a sub-menu with breadcrumb navigation. Press `Backspace` or `Esc` to go back.', code: `() => {
  const toast = useToast();
  const items = [
    {
      id: 'theme',
      label: 'Switch Theme',
      description: 'Change colour scheme',
      group: 'Preferences',
      icon: <Icon name="settings" />,
      children: [
        { id: 'blue', label: 'Blue Theme', onSelect: () => toast.success('Switched to Blue') },
        { id: 'pink', label: 'Pink Theme', onSelect: () => toast.success('Switched to Pink') },
        { id: 'dark', label: 'Dark Theme', onSelect: () => toast.success('Switched to Dark') },
      ],
    },
    {
      id: 'git',
      label: 'Git Workflows',
      group: 'Developer',
      icon: <Icon name="folder" />,
      children: [
        { id: 'commit', label: 'Git: Commit Staged', shortcut: ['⌘', '↵'], onSelect: () => toast.info('Committed') },
        { id: 'push', label: 'Git: Push to Origin', onSelect: () => toast.info('Pushed') },
      ],
    },
  ];
  return (
    <CommandPalette
      shortcut={false}
      items={items}
      trigger={<Button variant="outlined" startIcon={<Icon name="dashboard" />}>Workflow Palette</Button>}
    />
  );
}` },
      { title: 'Navigate to another page', description: 'Set `href` on any item (and optionally `onSelect` to show a toast or track navigation) to jump directly to another route.', code: `() => {
  const toast = useToast();
  const items = [
    { id: 'install', label: 'Installation', description: 'Get started with TonalKit', group: 'Guides', icon: <Icon name="download" />, href: '#/installation', onSelect: () => toast.info('Opening Installation…') },
    { id: 'theming', label: 'Theming Guide', description: 'Tokens, colours and custom themes', group: 'Guides', icon: <Icon name="settings" />, href: '#/theming', onSelect: () => toast.info('Opening Theming…') },
    { id: 'button', label: 'Button Component', group: 'Components', icon: <Icon name="star" />, href: '#/components/button', onSelect: () => toast.info('Opening Button…') },
    { id: 'treeview', label: 'TreeView Component', group: 'Components', icon: <Icon name="folder" />, href: '#/components/tree-view', onSelect: () => toast.info('Opening TreeView…') },
    { id: 'rating', label: 'Rating Component', group: 'Components', icon: <Icon name="favorite" />, href: '#/components/rating', onSelect: () => toast.info('Opening Rating…') },
  ];
  return (
    <CommandPalette
      shortcut={false}
      placeholder="Jump to a docs page…"
      items={items}
      trigger={<Button variant="tonal" startIcon={<Icon name="chevron-right" />}>Navigate Docs</Button>}
    />
  );
}` },
      { title: 'Custom shortcut and size', description: 'Pass `shortcut="mod+shift+p"` or `shortcut={false}` to disable the global listener.', code: `() => {
  const toast = useToast();
  const items = [
    { id: 'docs', label: 'Search Documentation', icon: <Icon name="file" />, onSelect: () => toast.info('Searching docs…') },
    { id: 'profile', label: 'View Profile', icon: <Icon name="person" />, onSelect: () => toast.info('Opening profile…') },
  ];
  return (
    <CommandPalette
      size="lg"
      shortcut="mod+shift+p"
      placeholder="Run a workflow command…"
      items={items}
      trigger={({ open }) => <Button onClick={open}>Open Large Palette (⌘⇧P)</Button>}
    />
  );
}` },
    ],
    api: [
      { name: 'CommandPalette', description: htmlNote, props: [
        p('items', 'CommandItem<T>[]', undefined, 'List of commands and nested workflows.', true),
        p('open / defaultOpen', 'boolean', 'false', 'Visibility (controlled / initial).'),
        p('onOpenChange', '(open: boolean) => void', undefined, 'Called when the palette opens or closes.'),
        p('onSelect', '(item: CommandItem<T>) => void', undefined, 'Called when a leaf command is executed.'),
        p('query / onQueryChange', 'string / (q: string) => void', "''", 'Search query (controlled / change handler).'),
        p('shortcut', 'string | false', "'mod+k'", 'Global keyboard shortcut (`mod` = `⌘` on Mac, `Ctrl` on Windows/Linux), or `false` to disable.'),
        p('placeholder', 'string', "'Type a command or search…'", 'Search input placeholder.'),
        p('emptyText', 'ReactNode', "'No matching commands found.'", 'Content shown when no items match.'),
        p('closeOnSelect', 'boolean', 'true', 'Close after executing a leaf command.'),
        p('closeOnBackdrop', 'boolean', 'true', 'Close when clicking the backdrop.'),
        p('closeOnEsc', 'boolean', 'true', 'Close on Escape at root level.'),
        p('showFooter', 'boolean', 'true', 'Show keyboard hint bar in the footer.'),
        p('filter', '(item, query) => boolean', undefined, 'Custom search filter predicate.'),
        p('trigger', 'ReactNode | ((ctx) => ReactNode)', undefined, 'Optional button/element to open the palette.'),
        p('size', "'sm' | 'md' | 'lg'", "'md'", 'Panel width 440 / 580 / 720px.'),
      ] },
      { name: 'CommandItem<T>', props: [
        p('id', 'string', undefined, 'Unique command id.', true),
        p('label', 'string', undefined, 'Primary command label.', true),
        p('description', 'ReactNode', undefined, 'Secondary supporting text.'),
        p('group', 'string', undefined, 'Category heading.'),
        p('icon', 'ReactNode', undefined, 'Leading icon.'),
        p('shortcut', 'string | string[]', undefined, 'Shortcut keys displayed on the right.'),
        p('keywords', 'string[]', undefined, 'Extra search terms matched during filtering.'),
        p('href', 'string', undefined, 'URL navigated on select.'),
        p('disabled', 'boolean', 'false', 'Disable selection.'),
        p('onSelect', '(item: CommandItem<T>) => void', undefined, 'Per-item execution handler.'),
        p('children', 'CommandItem<T>[]', undefined, 'Nested sub-commands (drills down on select).'),
        p('data', 'T', undefined, 'Optional custom payload.'),
      ] },
    ],
    accessibility: [
      'Renders as a modal `dialog` with `aria-modal="true"`, focus trap, scroll lock and focus restoration on close.',
      'The search input uses `role="combobox"` linked to `role="listbox"` and `role="option"` items via `aria-controls` and `aria-activedescendant`.',
      'Keyboard navigation: `ArrowDown` / `ArrowUp` move selection, `Home` / `End` jump to ends, `Enter` executes or drills down, `Backspace` (when empty) goes back, and `Escape` goes back or closes.',
    ],
  },
  {
    slug: 'chat-bot',
    title: 'ChatBot (BETA)',
    group: 'Surfaces & Overlays',
    description: 'Generic, transport-agnostic chat interface built with TonalKit components (`Avatar`, `Button`, `Chip`, `Alert`, `Tooltip`, `ProgressBar`). Works for AI streaming assistants and non-AI live support/workflow chats.',
    imports: ['ChatBot'],
    notes: [
      '**BETA:** APIs and behavior are actively evolving and may change in upcoming minor releases.',
      'No socket or HTTP library is bundled (`socket.io-client` is intentionally excluded to keep the bundle small and vendor-neutral).',
      'Plug in REST `fetch`, SSE streaming (`appendChunk`), native `WebSocket`, or `socket.io-client` via `onSend` and controlled `messages`.',
      'Supports `AbortSignal` (`signal`) so clicking **Stop** cancels in-flight streams cleanly.',
    ],
    examples: [
      { title: 'AI streaming assistant (with stop, copy, regenerate & feedback)', layout: 'block', code: `() => {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const handleSend = async ({ text, signal, appendChunk }) => {
    const reply = 'You asked: "' + text + '". Here is a streamed response powered by TonalKit ChatBot — click Stop anytime, copy this message, or leave feedback below.';
    for (const word of reply.split(' ')) {
      if (signal.aborted) return;
      appendChunk(word + ' ');
      await new Promise((r) => setTimeout(r, 60));
    }
  };
  return (
    <ChatBot
      title="TonalKit AI"
      subtitle="Streaming assistant"
      status="online"
      messages={messages}
      onMessagesChange={setMessages}
      onSend={handleSend}
      onClear={() => setMessages([])}
      onRegenerate={() => toast.info('Regenerating response…')}
      onFeedback={(_, fb) => toast.success(fb ? 'Feedback saved: ' + fb : 'Feedback cleared')}
      suggestions={['Explain M3 tokens', 'How do I theme DataGrid?', 'Show streaming demo']}
      allowAttachments
      height={440}
    />
  );
}` },
      { title: 'Non-AI support chat (quick replies & typing indicator)', layout: 'block', code: `() => {
  const [messages, setMessages] = useState([
    { id: 'sys-1', role: 'system', content: 'Connected to Support Desk' },
    {
      id: 'a-1',
      role: 'assistant',
      senderName: 'Support Agent',
      content: 'Hi! Pick a topic below or type your question.',
      timestamp: new Date(),
      actions: [
        { id: 'act-1', label: 'Billing help', value: 'I need help with billing' },
        { id: 'act-2', label: 'Track order', value: 'Where is my order?' },
      ],
    },
  ]);
  const handleSend = async ({ text }) => {
    await new Promise((r) => setTimeout(r, 600));
    return {
      id: 'bot-' + Date.now(),
      role: 'assistant',
      senderName: 'Support Agent',
      content: 'Thanks! We created a ticket for: "' + text + '".',
      timestamp: new Date(),
    };
  };
  return (
    <ChatBot
      title="Support Desk"
      subtitle="Typical reply: 2 min"
      status="online"
      messages={messages}
      onMessagesChange={setMessages}
      onSend={handleSend}
      onClear={() => setMessages([])}
      showMessageActions={false}
      typingText="Agent is typing…"
      height={420}
    />
  );
}` },
      { title: 'Floating widget mode', description: 'Use `variant="floating"` to render a bottom-right launcher button that toggles the chat panel.', code: `() => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'} Floating Chat</Button>
      <ChatBot
        variant="floating"
        open={open}
        onOpenChange={setOpen}
        title="Quick Help"
        subtitle="Online"
        suggestions={['Getting started', 'Report a bug']}
        onSend={async ({ text }) => 'Received: ' + text}
      />
    </>
  );
}` },
    ],
    api: [
      { name: 'ChatBot<T>', description: htmlNote, props: [
        p('messages / defaultMessages / onMessagesChange', 'ChatMessage<T>[]', '[]', 'Controlled or initial message list.'),
        p('onSend', '(ctx: ChatSendContext) => Promise<void | string | ChatMessage<T>>', undefined, 'Transport-agnostic send handler (`text`, `attachments`, `signal`, `appendChunk`).'),
        p('onStop / onRetry / onRegenerate', 'function', undefined, 'Streaming stop, error retry, and regenerate handlers.'),
        p('onFeedback / onActionClick / onClear', 'function', undefined, 'Thumbs up/down feedback, quick-reply chip click, and clear history handlers.'),
        p('title / subtitle / headerActions', 'ReactNode', "'Chat'", 'Header content and custom controls.'),
        p('avatar / userAvatar / status', 'ReactNode / \'online\' | \'offline\' | \'connecting\'', "'online'", 'Avatars and presence/connection state.'),
        p('suggestions', 'string[]', undefined, 'Starter prompt chips shown in the welcome view.'),
        p('typing / typingText', 'boolean / string', 'false / \'Thinking…\'', 'External typing indicator (e.g. from WebSocket / Socket.IO).'),
        p('allowAttachments / accept', 'boolean / string', 'false', 'Enable file attachments with removable `Chip` previews.'),
        p('showTimestamps / showMessageActions', 'boolean', 'true', 'Toggle timestamps and copy/regenerate/feedback buttons.'),
        p('variant / open / defaultOpen / onOpenChange', '\'inline\' | \'floating\' / boolean', '\'inline\' / false', 'Inline panel or collapsible bottom-right floating widget.'),
        p('error / disabled / height / maxLength', 'ReactNode / boolean / number | string / number', '560', 'Error banner, disabled state, panel height, and character limit.'),
        p('renderMessage', '(message: ChatMessage<T>) => ReactNode', undefined, 'Custom renderer for message body content.'),
      ] },
      { name: 'ChatMessage<T>', props: [
        p('id / role / content', 'string / \'user\' | \'assistant\' | \'system\' / ReactNode', undefined, 'Core message fields.', true),
        p('timestamp / senderName / avatar', 'Date | string | number / string / ReactNode', undefined, 'Optional metadata.'),
        p('status / feedback', '\'sending\' | \'sent\' | \'streaming\' | \'error\' / \'up\' | \'down\' | null', undefined, 'Delivery state and user feedback.'),
        p('attachments / actions / data', 'ChatAttachment[] / ChatAction[] / T', undefined, 'Attachments, quick-reply chips, and custom payload.'),
      ] },
    ],
    accessibility: [
      'The message container uses `role="region"` and the scrollable log uses `role="log"` with `aria-live="polite"`.',
      'Press `Enter` to send and `Shift+Enter` for newlines; all icon-only controls include explicit `aria-label` attributes and tooltips.',
      'Respects `prefers-reduced-motion: reduce` for typing indicator animations.',
    ],
  },
];
