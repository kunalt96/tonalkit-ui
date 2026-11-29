import { p, type DocPage } from './types';

const htmlNote = 'Also accepts all native HTML attributes of the rendered element, and forwards `ref`.';

export const feedbackPages: DocPage[] = [
  {
    slug: 'alert',
    title: 'Alert',
    group: 'Feedback',
    description: 'An inline message that communicates status — information, success, warnings and errors.',
    imports: ['Alert'],
    examples: [
      { title: 'Severities', layout: 'column', code: `<>
  <Alert severity="info">A new version is available.</Alert>
  <Alert severity="success">Your changes have been saved.</Alert>
  <Alert severity="warning">Your session expires in 5 minutes.</Alert>
  <Alert severity="error">Payment failed. Check your card details.</Alert>
</>` },
      { title: 'Variants', layout: 'column', code: `<>
  <Alert severity="success" variant="tonal">Tonal (default)</Alert>
  <Alert severity="success" variant="filled">Filled</Alert>
  <Alert severity="success" variant="outlined">Outlined</Alert>
</>` },
      { title: 'Title, action and close', layout: 'column', code: `() => {
  const [open, setOpen] = useState(true);
  return open ? (
    <Alert severity="warning" title="Storage almost full" onClose={() => setOpen(false)} action={<Button size="sm" variant="text" color="warning">Upgrade</Button>}>
      You have used 95% of your storage.
    </Alert>
  ) : <Button size="sm" variant="outlined" onClick={() => setOpen(true)}>Show again</Button>;
}` },
      { title: 'Custom icon or none', layout: 'column', code: `<>
  <Alert severity="info" icon={<Icon name="star" />}>Custom icon</Alert>
  <Alert severity="info" icon={false}>No icon</Alert>
</>` },
    ],
    api: [{ name: 'Alert', description: htmlNote, props: [
      p('severity', "'info' | 'success' | 'warning' | 'error'", "'info'", 'Meaning and colour.'),
      p('variant', "'tonal' | 'filled' | 'outlined'", "'tonal'", 'Visual style.'),
      p('title', 'ReactNode', undefined, 'Bold heading.'),
      p('icon', 'ReactNode | false', 'by severity', 'Custom icon or `false` to hide.'),
      p('onClose', '() => void', undefined, 'Shows a close button.'),
      p('action', 'ReactNode', undefined, 'Element on the right (e.g. a button).'),
    ] }],
    accessibility: ['Rendered with `role="alert"`, so screen readers announce it when inserted.', 'The close button is labelled “Close”.'],
  },
  {
    slug: 'toast',
    title: 'Toast',
    group: 'Feedback',
    description: 'Short messages that appear temporarily (Material “snackbars”). Place `ToastProvider` once near the root and trigger toasts anywhere with `useToast()`.',
    imports: ['ToastProvider', 'useToast'],
    notes: ['`ToastProvider` must be inside `ThemeProvider`. This documentation site already has one, so the examples work.'],
    examples: [
      { title: 'Severities', code: `() => {
  const toast = useToast();
  return (
    <>
      <Button variant="outlined" onClick={() => toast.show({ message: 'Plain message' })}>Neutral</Button>
      <Button variant="outlined" color="info" onClick={() => toast.info('Heads up!')}>Info</Button>
      <Button variant="outlined" color="success" onClick={() => toast.success('Saved successfully')}>Success</Button>
      <Button variant="outlined" color="warning" onClick={() => toast.warning('Low battery')}>Warning</Button>
      <Button variant="outlined" color="error" onClick={() => toast.error('Upload failed')}>Error</Button>
    </>
  );
}` },
      { title: 'Action (undo)', code: `() => {
  const toast = useToast();
  return <Button onClick={() => toast.show({ message: 'Message archived', action: { label: 'Undo', onClick: () => toast.success('Restored') } })}>Archive</Button>;
}` },
      { title: 'Title, duration and persistence', code: `() => {
  const toast = useToast();
  return (
    <>
      <Button variant="tonal" onClick={() => toast.success('Everything is in sync', { title: 'Backup complete', duration: 2000 })}>2 second toast</Button>
      <Button variant="tonal" onClick={() => toast.error('Please try again later', { title: 'Server error', duration: 0 })}>Persistent</Button>
      <Button variant="text" onClick={() => toast.dismissAll()}>Dismiss all</Button>
    </>
  );
}` },
      { title: 'Update a toast by id', code: `() => {
  const toast = useToast();
  return <Button onClick={() => {
    toast.show({ id: 'upload', message: 'Uploading…', duration: 0, closable: false });
    setTimeout(() => toast.show({ id: 'upload', message: 'Upload complete', severity: 'success', duration: 3000 }), 1800);
  }}>Simulate upload</Button>;
}` },
    ],
    api: [
      { name: 'ToastProvider', props: [
        p('placement', "'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end'", "'bottom-center'", 'Where the stack appears.'),
        p('duration', 'number', '5000', 'Default auto-dismiss time in ms.'),
        p('max', 'number', '4', 'Maximum visible toasts; older ones are dismissed.'),
      ] },
      { name: 'useToast()', description: 'Returns the toast API. Throws if used outside `ToastProvider`.', props: [
        p('show', '(options: ToastOptions) => string', undefined, 'Show a toast, returns its id. Reusing an id updates that toast.'),
        p('info / success / warning / error', '(message, options?) => string', undefined, 'Shortcuts that set `severity`.'),
        p('dismiss', '(id: string) => void', undefined, 'Dismiss one toast.'),
        p('dismissAll', '() => void', undefined, 'Dismiss all toasts.'),
      ] },
      { name: 'ToastOptions', props: [
        p('message', 'ReactNode', undefined, 'Main text.', true),
        p('title', 'ReactNode', undefined, 'Optional heading.'),
        p('severity', "'neutral' | 'info' | 'success' | 'warning' | 'error'", "'neutral'", 'Icon accent.'),
        p('duration', 'number', 'provider', 'ms until auto-dismiss. `0` = stay until closed. Hovering or focusing pauses the timer.'),
        p('action', '{ label: string; onClick?: () => void }', undefined, 'Action button.'),
        p('closable', 'boolean', 'true', 'Show a close button.'),
        p('icon', 'ReactNode | false', 'by severity', 'Custom icon.'),
        p('id', 'string', 'auto', 'Stable id to update a toast.'),
        p('onClose', '() => void', undefined, 'Called once the toast is removed.'),
      ] },
    ],
    accessibility: ['Toasts use `role="status"` (errors use `role="alert"`).', 'Hovering or focusing a toast pauses its timer so people have time to read and reach the action.', 'Do not put critical information only in a toast — it disappears.'],
  },
  {
    slug: 'progress',
    title: 'Progress',
    group: 'Feedback',
    description: 'Linear and circular indicators that show the progress of an operation, or that something is happening.',
    imports: ['ProgressBar', 'ProgressCircle'],
    examples: [
      { title: 'Linear', layout: 'column', code: `<div style={{ width: '100%', display: 'grid', gap: 20 }}>
  <ProgressBar value={30} label="Download progress" />
  <ProgressBar value={65} buffer={85} color="secondary" />
  <ProgressBar indeterminate color="tertiary" />
  <ProgressBar value={80} size="lg" showValue color="success" />
</div>` },
      { title: 'Circular', code: `<>
  <ProgressCircle value={25} />
  <ProgressCircle value={70} showValue size={64} color="success" />
  <ProgressCircle indeterminate color="tertiary" />
  <ProgressCircle value={40} size={32} thickness={3} color="error" />
</>` },
      { title: 'Live update', layout: 'column', code: `() => {
  const [v, setV] = useState(0);
  useEffect(() => { const t = setInterval(() => setV((x) => (x >= 100 ? 0 : x + 5)), 400); return () => clearInterval(t); }, []);
  return (
    <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 24 }}>
      <ProgressBar value={v} showValue label="Uploading" />
      <ProgressCircle value={v} showValue size={56} />
    </div>
  );
}` },
    ],
    api: [
      { name: 'ProgressBar', description: htmlNote, props: [
        p('value', 'number', undefined, 'Progress 0–100. Omit for indeterminate.'),
        p('buffer', 'number', undefined, 'Secondary buffer value 0–100.'),
        p('indeterminate', 'boolean', 'false', 'Unknown duration.'),
        p('color', 'ColorRole', "'primary'", 'Colour role.'),
        p('size', "'sm' | 'md' | 'lg'", "'sm'", 'Height 4 / 8 / 12px.'),
        p('showValue', 'boolean', 'false', 'Show the percentage.'),
        p('label', 'string', undefined, 'Accessible name.'),
      ] },
      { name: 'ProgressCircle', props: [
        p('value', 'number', undefined, 'Progress 0–100.'),
        p('indeterminate', 'boolean', 'false', 'Unknown duration.'),
        p('size', 'number', '48', 'Diameter in px.'),
        p('thickness', 'number', '4', 'Stroke width in px.'),
        p('color', 'ColorRole', "'primary'", 'Colour role.'),
        p('showValue', 'boolean', 'false', 'Show the percentage in the centre.'),
        p('label', 'string', undefined, 'Accessible name.'),
      ] },
    ],
    accessibility: ['Both use `role="progressbar"` with `aria-valuemin/max/now` (omitted when indeterminate). Provide `label` to name them.'],
  },
  {
    slug: 'loader',
    title: 'Loader',
    group: 'Feedback',
    description: 'Indeterminate loading indicators: a circular spinner and three alternative animations.',
    imports: ['Loader', 'Spinner'],
    examples: [
      { title: 'Variants', code: `<>
  <Loader variant="spinner" />
  <Loader variant="dots" />
  <Loader variant="bars" />
  <Loader variant="pulse" />
</>` },
      { title: 'Sizes, colors and labels', code: `<>
  <Loader size="sm" label="Loading" />
  <Loader size="md" color="tertiary" variant="dots" label="Fetching data" />
  <Loader size="lg" color="success" variant="bars" />
  <Spinner size={56} color="error" />
</>` },
      { title: 'In a button-like surface', layout: 'block', code: `<Card variant="outlined" style={{ padding: 32, display: 'grid', placeItems: 'center' }}>
  <Loader variant="spinner" size="lg" label="Loading your dashboard…" />
</Card>` },
    ],
    api: [
      { name: 'Loader', description: htmlNote, props: [
        p('variant', "'spinner' | 'dots' | 'bars' | 'pulse'", "'spinner'", 'Animation style.'),
        p('size', "'sm' | 'md' | 'lg'", "'md'", 'Size.'),
        p('color', 'ColorRole', "'primary'", 'Colour role.'),
        p('label', 'string', undefined, 'Visible text; also the accessible name.'),
      ] },
      { name: 'Spinner', props: [
        p('size', "'sm' | 'md' | 'lg' | number", "'md'", '16 / 24 / 40px or a px number.'),
        p('color', 'ColorRole', "'primary'", 'Colour role.'),
        p('label', 'string', "'Loading'", 'Accessible name.'),
      ] },
    ],
    accessibility: ['`Loader` is a `role="status"` live region with visually hidden “Loading” text when no label is given.', 'Animations stop under `prefers-reduced-motion`.'],
  },
];
