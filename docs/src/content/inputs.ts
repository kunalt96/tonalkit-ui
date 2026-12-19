import { p, type DocPage } from './types';

const fieldProps = [
  p('variant', "'outlined' | 'filled'", "'outlined'", 'Visual style of the field.'),
  p('label', 'ReactNode', undefined, 'Floating label.'),
  p('helperText', 'ReactNode', undefined, 'Helper or error message under the field.'),
  p('error', 'boolean', 'false', 'Error state (red outline, helper text turns red, `aria-invalid`).'),
  p('disabled', 'boolean', 'false', 'Disable the field.'),
  p('startAdornment', 'ReactNode', undefined, 'Element before the text, e.g. an `Icon`.'),
  p('endAdornment', 'ReactNode', undefined, 'Element after the text, e.g. an icon or button.'),
  p('fullWidth', 'boolean', 'false', 'Stretch to the container width (default width is 240px).'),
  p('size', "'sm' | 'md'", "'md'", '`md` is 56px tall, `sm` is 40px.'),
];

export const inputPages: DocPage[] = [
  {
    slug: 'button',
    title: 'Button',
    group: 'Buttons & Inputs',
    description: 'Buttons let people take action. Five Material emphasis levels, icons, loading state, toggle mode and an optional badge.',
    imports: ['Button'],
    examples: [
      {
        title: 'Variants', description: 'From highest to lowest emphasis: filled, tonal, elevated, outlined, text.', code: `<>
  <Button>Filled</Button>
  <Button variant="tonal">Tonal</Button>
  <Button variant="elevated">Elevated</Button>
  <Button variant="outlined">Outlined</Button>
  <Button variant="text">Text</Button>
</>` },
      {
        title: 'Colors', description: 'Use a colour role for meaning: `error` for destructive actions, `success` for confirmations.', code: `<>
  {['primary', 'secondary', 'tertiary', 'error', 'success', 'warning', 'info'].map((c) => (
    <Button key={c} color={c}>{c}</Button>
  ))}
</>` },
      {
        title: 'Sizes', code: `<>
  <Button size="sm">Small</Button>
  <Button size="md">Medium</Button>
  <Button size="lg">Large</Button>
</>` },
      {
        title: 'Icons', description: 'Use `startIcon` / `endIcon`, or `iconOnly` for a round icon button (add an `aria-label`).', code: `<>
  <Button startIcon={<Icon name="add" />}>Create</Button>
  <Button variant="tonal" endIcon={<Icon name="chevron-right" />}>Continue</Button>
  <Button variant="outlined" startIcon={<Icon name="download" />}>Download</Button>
  <Button iconOnly aria-label="Favorite"><Icon name="favorite" /></Button>
  <Button iconOnly variant="tonal" aria-label="Edit"><Icon name="edit" /></Button>
  <Button iconOnly variant="outlined" aria-label="Delete" color="error"><Icon name="delete" /></Button>
</>` },
      {
        title: 'Badge', description: 'Pass `badge` as a number, text, or `true` for a dot. The badge sits on the button corner.', code: `<>
  <Button badge={3} startIcon={<Icon name="mail" />}>Inbox</Button>
  <Button variant="tonal" badge="NEW">Features</Button>
  <Button iconOnly variant="outlined" badge aria-label="Notifications"><Icon name="notifications" /></Button>
  <Button iconOnly variant="text" badge={120} aria-label="Messages"><Icon name="mail" /></Button>
</>` },
      {
        title: 'Loading and disabled', code: `() => {
  const [loading, setLoading] = useState(false);
  return (
    <>
      <Button loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1800); }}>Save changes</Button>
      <Button variant="outlined" loading>Loading</Button>
      <Button disabled>Disabled</Button>
      <Button variant="outlined" disabled>Disabled</Button>
    </>
  );
}` },
      {
        title: 'Toggle button', description: 'Setting `selected` turns the button into a toggle (`aria-pressed`).', code: `() => {
  const [on, setOn] = useState(false);
  return <Button variant="outlined" selected={on} onClick={() => setOn(!on)} startIcon={<Icon name="star" />}>{on ? 'Starred' : 'Star'}</Button>;
}` },
      {
        title: 'As a link, shape and full width', code: `<Stack spacing={2} style={{ width: 320 }}>
  <Button as="a" href="https://react.dev" target="_blank" rel="noreferrer" variant="tonal">I am a link</Button>
  <Button shape="square">Square shape</Button>
  <Button fullWidth variant="outlined">Full width</Button>
</Stack>`, layout: 'block'
      },
    ],
    api: [{
      name: 'Button', description: 'Extends native `<button>` attributes and forwards `ref`.', props: [
        p('variant', "'filled' | 'tonal' | 'elevated' | 'outlined' | 'text'", "'filled'", 'Emphasis level.'),
        p('size', "'sm' | 'md' | 'lg'", "'md'", 'Height 32 / 40 / 56px.'),
        p('color', "'primary' | 'secondary' | 'tertiary' | 'error' | 'success' | 'warning' | 'info'", "'primary'", 'Colour role.'),
        p('startIcon / endIcon', 'ReactNode', undefined, 'Icon before / after the label.'),
        p('iconOnly', 'boolean', 'false', 'Circular button holding only `children` as an icon. Provide `aria-label`.'),
        p('loading', 'boolean', 'false', 'Shows a spinner, disables interaction, sets `aria-busy`.'),
        p('selected', 'boolean', undefined, 'Toggle state. When defined, `aria-pressed` is set.'),
        p('badge', 'number | string | boolean', undefined, 'Corner badge: number/text, or `true` for a dot.'),
        p('shape', "'round' | 'square'", "'round'", 'Pill or rounded-rectangle shape.'),
        p('fullWidth', 'boolean', 'false', 'Fill the container width.'),
        p('as', 'ElementType', "'button'", 'Render another element, e.g. `a` or a router `Link`.'),
        p('href / target / rel', 'string', undefined, 'Used when rendering as a link.'),
        p('disabled', 'boolean', 'false', 'Disable the button.'),
      ]
    }],
    accessibility: ['Native `<button>` semantics, with `type="button"` by default (so it never submits a form by accident).', 'Icon-only buttons must have an `aria-label`.', 'Visible focus ring (`:focus-visible`), 48px minimum target via padding in `lg`, state layers for hover/pressed.', 'When `as="a"`, disabled/loading apply `aria-disabled` and block clicks.'],
  },
  {
    slug: 'input',
    title: 'Input',
    group: 'Buttons & Inputs',
    description: 'Single-line text field with floating label, adornments, helper text, validation state, password toggle and clear button.',
    imports: ['Input'],
    examples: [
      {
        title: 'Variants', layout: 'row', code: `<>
  <Input label="Outlined" />
  <Input label="Filled" variant="filled" />
  <Input label="With value" defaultValue="Hello" />
</>` },
      {
        title: 'Helper text and errors', code: `() => {
  const [v, setV] = useState('hi');
  const invalid = !v.includes('@');
  return <Input label="Email" value={v} onChange={(e) => setV(e.target.value)} error={invalid} helperText={invalid ? 'Enter a valid email address' : 'We will never share it'} />;
}` },
      {
        title: 'Adornments', code: `<>
  <Input label="Search" startAdornment={<Icon name="search" />} />
  <Input label="Amount" startAdornment="$" endAdornment="USD" type="number" />
  <Input label="Email" variant="filled" startAdornment={<Icon name="mail" />} />
</>` },
      {
        title: 'Password, clear and counter', code: `<>
  <Input label="Password" type="password" defaultValue="secret" />
  <Input label="Clearable" clearable defaultValue="Clear me" />
  <Input label="Username" maxLength={12} showCounter helperText="Letters and numbers" />
</>` },
      {
        title: 'Sizes, disabled and full width', layout: 'column', code: `<>
  <Input label="Small" size="sm" />
  <Input label="Disabled" disabled defaultValue="Can't edit" />
  <Input label="Full width" fullWidth placeholder="Placeholder shows once focused" />
</>` },
    ],
    api: [{
      name: 'Input', description: 'Extends native `<input>` attributes (`type`, `value`, `defaultValue`, `placeholder`, `maxLength`, …) and forwards `ref` to the input element. Works controlled and uncontrolled.', props: [
        ...fieldProps,
        p('clearable', 'boolean', 'false', 'Show a × button while the field has a value.'),
        p('onClear', '() => void', undefined, 'Called after the clear button is pressed.'),
        p('showCounter', 'boolean', 'false', 'Show `length / maxLength` (requires `maxLength`).'),
        p('wrapperClassName', 'string', undefined, 'Class for the outer wrapper (`className` targets the native input).'),
        p('type', 'string', "'text'", '`password` adds a show/hide toggle.'),
      ]
    }],
    accessibility: ['The label is a real `<label>` linked by `id` (auto-generated when omitted).', 'Helper/error text is linked with `aria-describedby`; errors set `aria-invalid`.', 'The password and clear buttons have accessible names.'],
  },
  {
    slug: 'textarea',
    title: 'Textarea',
    group: 'Buttons & Inputs',
    description: 'Multi-line text field with the same look as Input, optional auto-resizing and a character counter.',
    imports: ['Textarea'],
    examples: [
      {
        title: 'Basic', code: `<>
  <Textarea label="Message" />
  <Textarea label="Filled" variant="filled" defaultValue={'Line one\\nLine two'} />
</>` },
      { title: 'Auto resize', description: 'Grows with content up to `maxRows`, then scrolls.', code: `<Textarea label="Notes" autoResize minRows={2} maxRows={6} fullWidth helperText="Keep typing…" />`, layout: 'block' },
      {
        title: 'Counter and validation', code: `() => {
  const [v, setV] = useState('');
  return <Textarea label="Bio" value={v} onChange={(e) => setV(e.target.value)} maxLength={120} showCounter error={v.length > 0 && v.length < 10} helperText={v.length < 10 ? 'Write at least 10 characters' : ' '} />;
}` },
    ],
    api: [{
      name: 'Textarea', description: 'Extends native `<textarea>` attributes and forwards `ref`.', props: [
        ...fieldProps,
        p('autoResize', 'boolean', 'false', 'Grow with the content.'),
        p('minRows', 'number', '3', 'Minimum visible rows.'),
        p('maxRows', 'number', undefined, 'Maximum rows when `autoResize` is on.'),
        p('showCounter', 'boolean', 'false', 'Show `length / maxLength` (requires `maxLength`).'),
      ]
    }],
    accessibility: ['Same labelling and error semantics as `Input`.'],
  },
  {
    slug: 'input-tags',
    title: 'Input Tags',
    group: 'Buttons & Inputs',
    description: 'A text field that turns typed values into removable chips. Press Enter or comma to add, Backspace to remove the last tag, or paste a comma-separated list.',
    imports: ['InputTags'],
    examples: [
      { title: 'Basic', code: `<InputTags label="Skills" placeholder="Type and press Enter" defaultValue={['React', 'TypeScript']} />` },
      {
        title: 'Controlled', code: `() => {
  const [tags, setTags] = useState(['design', 'dev']);
  return (
    <Stack spacing={2} style={{ width: 360 }}>
      <InputTags label="Tags" value={tags} onChange={setTags} fullWidth />
      <span>Value: {JSON.stringify(tags)}</span>
    </Stack>
  );
}`, layout: 'block'
      },
      {
        title: 'Validation, limit and duplicates', code: `<InputTags
  label="Invite by email"
  variant="filled"
  max={4}
  fullWidth
  helperText="Up to 4 addresses"
  validate={(t) => /^\\S+@\\S+\\.\\S+$/.test(t) || 'Not a valid email'}
/>`, layout: 'block'
      },
      { title: 'Custom delimiters', description: 'Use Space and Tab as extra delimiters.', code: `<InputTags label="Keywords" delimiters={['Enter', ',', ' ', 'Tab']} allowDuplicates fullWidth />`, layout: 'block' },
    ],
    api: [{
      name: 'InputTags', props: [
        p('value', 'string[]', undefined, 'Tags (controlled).'),
        p('defaultValue', 'string[]', '[]', 'Initial tags (uncontrolled).'),
        p('onChange', '(tags: string[]) => void', undefined, 'Called when tags change.'),
        p('placeholder', 'string', undefined, 'Placeholder for the text input.'),
        p('delimiters', 'string[]', "['Enter', ',']", 'Keys that commit the typed text.'),
        p('max', 'number', undefined, 'Maximum number of tags. Shows a counter.'),
        p('allowDuplicates', 'boolean', 'false', 'Allow the same tag twice.'),
        p('validate', '(tag: string) => boolean | string', undefined, 'Return `true` to accept, `false` or an error message to reject.'),
        p('addOnBlur', 'boolean', 'true', 'Commit pending text when the field loses focus.'),
        p('onReject', "(tag, reason: 'duplicate' | 'max' | 'invalid') => void", undefined, 'Called when a tag is refused.'),
        ...fieldProps,
      ]
    }],
    accessibility: ['Each tag is a chip with a labelled remove button; the text input keeps the field label.', 'Backspace in an empty input removes the last tag, so mouse use is optional.'],
  },
  {
    slug: 'checkbox',
    title: 'Checkbox',
    group: 'Buttons & Inputs',
    description: 'Lets people select one or more options. Supports an indeterminate state for “select all” patterns.',
    imports: ['Checkbox'],
    examples: [
      {
        title: 'Basic', layout: 'column', code: `<>
  <Checkbox label="Accept terms" />
  <Checkbox label="Checked by default" defaultChecked />
  <Checkbox label="Disabled" disabled />
  <Checkbox label="Disabled checked" disabled defaultChecked />
</>` },
      {
        title: 'Description and label placement', layout: 'column', code: `<>
  <Checkbox label="Email notifications" description="Receive a summary every Monday" defaultChecked />
  <Checkbox label="Label first" labelPlacement="start" />
</>` },
      {
        title: 'Indeterminate (select all)', layout: 'column', code: `() => {
  const [items, setItems] = useState({ a: true, b: false, c: false });
  const all = Object.values(items).every(Boolean);
  const some = Object.values(items).some(Boolean);
  return (
    <>
      <Checkbox label="Select all" checked={all} indeterminate={some && !all} onChange={(e) => setItems({ a: e.target.checked, b: e.target.checked, c: e.target.checked })} />
      {Object.keys(items).map((k) => (
        <div key={k} style={{ marginInlineStart: 24 }}>
          <Checkbox label={'Option ' + k.toUpperCase()} checked={items[k]} onChange={(e) => setItems({ ...items, [k]: e.target.checked })} />
        </div>
      ))}
    </>
  );
}` },
      {
        title: 'Colors and error', code: `<>
  <Checkbox label="Primary" defaultChecked />
  <Checkbox label="Secondary" color="secondary" defaultChecked />
  <Checkbox label="Tertiary" color="tertiary" defaultChecked />
  <Checkbox label="Error" error />
</>` },
    ],
    api: [{
      name: 'Checkbox', description: 'Extends native `<input type="checkbox">` attributes (`checked`, `defaultChecked`, `onChange`, `name`, `value`, `disabled`…).', props: [
        p('label', 'ReactNode', undefined, 'Visible label.'),
        p('description', 'ReactNode', undefined, 'Secondary text under the label.'),
        p('indeterminate', 'boolean', 'false', 'Partially selected state.'),
        p('error', 'boolean', 'false', 'Error styling and `aria-invalid`.'),
        p('color', "ColorRole", "'primary'", 'Colour of the checked state.'),
        p('labelPlacement', "'end' | 'start'", "'end'", 'Side of the label.'),
      ]
    }],
    accessibility: ['Uses a real `<input type="checkbox">`, so it works with forms, keyboard (Space) and assistive tech.', 'The whole label is clickable; the hit area is 40×40px.'],
  },
  {
    slug: 'radio',
    title: 'Radio',
    group: 'Buttons & Inputs',
    description: 'Lets people choose exactly one option from a set. `RadioGroup` manages the value and shared `name`.',
    imports: ['RadioGroup', 'Radio'],
    examples: [
      {
        title: 'Group', code: `<RadioGroup label="Plan" defaultValue="pro">
  <Radio value="free" label="Free" />
  <Radio value="pro" label="Pro" />
  <Radio value="team" label="Team" />
</RadioGroup>` },
      {
        title: 'Horizontal and controlled', code: `() => {
  const [v, setV] = useState('b');
  return (
    <Stack spacing={1}>
      <RadioGroup label="Size" orientation="horizontal" value={v} onChange={setV}>
        <Radio value="a" label="Small" /><Radio value="b" label="Medium" /><Radio value="c" label="Large" />
      </RadioGroup>
      <span>Selected: <b>{v}</b></span>
    </Stack>
  );
}`, layout: 'block'
      },
      {
        title: 'Descriptions and disabled', code: `<RadioGroup defaultValue="email" label="Contact me by">
  <Radio value="email" label="Email" description="Best for non-urgent updates" />
  <Radio value="sms" label="SMS" description="Only for urgent alerts" />
  <Radio value="none" label="Do not contact" disabled />
</RadioGroup>` },
    ],
    api: [
      {
        name: 'RadioGroup', props: [
          p('value', 'string', undefined, 'Selected value (controlled).'),
          p('defaultValue', 'string', undefined, 'Initially selected value.'),
          p('onChange', '(value: string) => void', undefined, 'Called with the new value.'),
          p('name', 'string', 'auto', 'Shared `name` of the inputs.'),
          p('label', 'ReactNode', undefined, 'Group label (also the accessible name).'),
          p('orientation', "'vertical' | 'horizontal'", "'vertical'", 'Layout direction.'),
          p('disabled', 'boolean', 'false', 'Disable all radios.'),
          p('color', 'ColorRole', "'primary'", 'Colour for all radios.'),
        ]
      },
      {
        name: 'Radio', description: 'Extends native `<input type="radio">` attributes.', props: [
          p('value', 'string', undefined, 'Value reported to the group.', true),
          p('label', 'ReactNode', undefined, 'Visible label.'),
          p('description', 'ReactNode', undefined, 'Secondary text.'),
          p('color', 'ColorRole', undefined, 'Overrides the group colour.'),
          p('disabled', 'boolean', undefined, 'Disable this option.'),
        ]
      },
    ],
    accessibility: ['The group has `role="radiogroup"` labelled by its label.', 'Native radio inputs give arrow-key navigation inside the group.'],
  },
  {
    slug: 'file-upload',
    title: 'File Upload',
    group: 'Buttons & Inputs',
    description: 'File picker with drag and drop, type/size/count validation and a removable list of selected files.',
    imports: ['FileUpload'],
    examples: [
      { title: 'Dropzone', layout: 'block', code: `<FileUpload multiple hint="PNG, JPG or PDF up to 5 MB" accept="image/*,.pdf" maxSize={5 * 1024 * 1024} />` },
      {
        title: 'Single image with validation feedback', layout: 'block', code: `() => {
  const [msg, setMsg] = useState('Choose an image smaller than 1 MB');
  return (
    <FileUpload
      accept="image/*"
      maxSize={1024 * 1024}
      hint="Image only · max 1 MB"
      helperText={msg}
      onChange={(f) => setMsg(f.length ? 'Selected ' + f[0].name : 'Choose an image smaller than 1 MB')}
      onReject={(r) => setMsg('Rejected: ' + r.map((x) => x.file.name + ' (' + x.reason + ')').join(', '))}
    />
  );
}` },
      { title: 'Button variant', layout: 'block', code: `<FileUpload variant="button" title="Attach files" multiple maxFiles={3} hint="Up to 3 files" />` },
      {
        title: 'Controlled', layout: 'block', code: `() => {
  const [files, setFiles] = useState([]);
  return (
    <Stack spacing={2}>
      <FileUpload multiple value={files} onChange={setFiles} />
      <Button variant="outlined" size="sm" disabled={!files.length} onClick={() => setFiles([])}>Clear all ({files.length})</Button>
    </Stack>
  );
}` },
    ],
    api: [{
      name: 'FileUpload', props: [
        p('accept', 'string', undefined, 'Allowed types, like the native attribute: `image/*,.pdf`.'),
        p('multiple', 'boolean', 'false', 'Allow several files.'),
        p('maxSize', 'number', undefined, 'Maximum bytes per file.'),
        p('maxFiles', 'number', undefined, 'Maximum number of files.'),
        p('value', 'File[]', undefined, 'Selected files (controlled).'),
        p('defaultValue', 'File[]', '[]', 'Initial files.'),
        p('onChange', '(files: File[]) => void', undefined, 'Called with the full list after adding or removing.'),
        p('onReject', '(rejections: { file: File; reason: "type" | "size" | "count" }[]) => void', undefined, 'Called with refused files.'),
        p('variant', "'dropzone' | 'button'", "'dropzone'", 'Drag-and-drop area or just a button.'),
        p('title', 'ReactNode', undefined, 'Main text of the zone / button label.'),
        p('hint', 'ReactNode', undefined, 'Secondary text.'),
        p('showFileList', 'boolean', 'true', 'Show the list of selected files.'),
        p('error / helperText', 'boolean / ReactNode', undefined, 'Error state and message.'),
        p('disabled', 'boolean', 'false', 'Disable the control.'),
      ]
    },
    { name: 'formatBytes', props: [p('formatBytes', '(bytes: number) => string', undefined, 'Utility used for the file sizes, exported for convenience.')] }],
    accessibility: ['The dropzone is a keyboard-focusable `role="button"` (Enter/Space opens the dialog).', 'Rejection messages are announced with `role="alert"`; each remove button names its file.'],
  },
  {
    slug: 'calendar',
    title: 'Calendar',
    group: 'Buttons & Inputs',
    description: 'Month calendar for choosing a date or a range, with min/max, disabled dates, localisation, a year picker and full keyboard navigation.',
    imports: ['Calendar'],
    examples: [
      {
        title: 'Single date', code: `() => {
  const [d, setD] = useState(new Date());
  return (
    <Stack spacing={2}>
      <Calendar value={d} onChange={setD} showToday />
      <span>Selected: <b>{d ? d.toDateString() : 'none'}</b></span>
    </Stack>
  );
}`, layout: 'block'
      },
      {
        title: 'Date range', code: `() => {
  const [r, setR] = useState({ start: null, end: null });
  return (
    <Stack spacing={2}>
      <Calendar mode="range" value={r} onChange={setR} />
      <span>{r.start ? r.start.toDateString() : '…'} → {r.end ? r.end.toDateString() : '…'}</span>
    </Stack>
  );
}`, layout: 'block'
      },
      {
        title: 'Limits and disabled dates', description: 'Only the next 30 days are selectable, and weekends are disabled.', code: `() => {
  const today = new Date();
  const max = new Date(); max.setDate(max.getDate() + 30);
  return <Calendar min={today} max={max} disabledDate={(d) => d.getDay() === 0 || d.getDay() === 6} defaultValue={null} />;
}` },
      {
        title: 'Locale and week start', code: `<>
  <Calendar locale="de-DE" weekStartsOn={1} defaultValue={new Date()} />
  <Calendar locale="ja-JP" showOutsideDays={false} defaultValue={new Date()} />
</>` },
    ],
    api: [{
      name: 'Calendar', description: 'Two modes selected by `mode`. Extends native `<div>` attributes.', props: [
        p('mode', "'single' | 'range'", "'single'", 'Selection mode.'),
        p('value', 'Date | null  (single)  ·  { start, end }  (range)', undefined, 'Selected value (controlled).'),
        p('defaultValue', 'same as value', undefined, 'Initial value (uncontrolled).'),
        p('onChange', '(date: Date) => void  ·  (range: DateRange) => void', undefined, 'Called when the selection changes. In range mode it fires on the first click (`end: null`) and on the second.'),
        p('month / defaultMonth', 'Date', undefined, 'Visible month (controlled / initial).'),
        p('onMonthChange', '(month: Date) => void', undefined, 'Called when the visible month changes.'),
        p('locale', 'string', "'en-US'", 'BCP 47 locale used by `Intl` for month and weekday names.'),
        p('weekStartsOn', '0 | 1 | 2 | 3 | 4 | 5 | 6', '0', 'First day of week (0 = Sunday).'),
        p('min / max', 'Date', undefined, 'Earliest / latest selectable date.'),
        p('disabledDate', '(date: Date) => boolean', undefined, 'Return `true` to disable a date.'),
        p('showOutsideDays', 'boolean', 'true', 'Show days of adjacent months.'),
        p('showToday', 'boolean', 'false', 'Show a “Today” button.'),
        p('disabled', 'boolean', 'false', 'Disable the whole calendar.'),
      ]
    }],
    accessibility: ['Implemented as an ARIA `grid`; arrow keys move by day/week, Home/End go to the row ends, PageUp/PageDown change month (Shift = year).', 'Each day has a full-date accessible name; today uses `aria-current="date"`.', 'Disabled dates are exposed with `aria-disabled`.'],
  },
  {
    slug: 'rating',
    title: 'Rating',
    group: 'Buttons & Inputs',
    description: 'Interactive or read-only rating control with three built-in icon presets (`star`, `heart`, `thumb`), custom icon support, configurable scale and half-step precision.',
    imports: ['Rating'],
    examples: [
      {
        title: 'Basic and controlled', code: `() => {
  const [val, setVal] = useState(3);
  return (
    <Stack spacing={2}>
      <Rating value={val} onChange={setVal} showValue />
      <Rating defaultValue={4} clearable showValue />
      <Rating defaultValue={3.5} precision={0.5} readOnly showValue />
    </Stack>
  );
}`, layout: 'block'
      },
      {
        title: 'Built-in icon presets', description: 'Three icons ship out of the box: `star`, `heart` and `thumb`.', layout: 'column', code: `<>
  <Rating icon="star" defaultValue={4} color="warning" />
  <Rating icon="heart" defaultValue={3} color="error" />
  <Rating icon="thumb" defaultValue={4} color="primary" />
</>` },
      {
        title: 'Custom scale and half precision', code: `<>
  <Rating max={10} defaultValue={7} size="sm" showValue />
  <Rating max={5} precision={0.5} defaultValue={3.5} size="lg" showValue />
</>`, layout: 'column'
      },
      {
        title: 'Custom icons and labels', description: 'Pass any `ReactNode` or a render function `(state) => ReactNode`, plus `labels` for step descriptions.', layout: 'column', code: `() => {
  const [hovered, setHovered] = useState(null);
  const [val, setVal] = useState(4);
  const labels = ['Terrible', 'Bad', 'Okay', 'Good', 'Great'];
  return (
    <Stack spacing={3}>
      <Stack direction="row" spacing={3} alignItems="center">
        <Rating
          value={val}
          onChange={setVal}
          onHoverChange={setHovered}
          labels={labels}
          icon={<Icon name="check-circle" size={28} />}
          color="success"
        />
        <span>{labels[(hovered !== null ? hovered : val) - 1] || 'Select'}</span>
      </Stack>
      <Rating
        defaultValue={3}
        animated={false}
        icon={({ filled }) => <span style={{ fontSize: 22, filter: filled ? 'none' : 'grayscale(1) opacity(0.4)' }}>🔥</span>}
      />
    </Stack>
  );
}` },
      {
        title: 'Sizes and states', layout: 'column', code: `<>
  <Rating size="sm" defaultValue={3} />
  <Rating size="md" defaultValue={3} />
  <Rating size="lg" defaultValue={3} />
  <Rating disabled defaultValue={2} />
</>` },
    ],
    api: [{
      name: 'Rating', description: 'Extends native `<div>` attributes and forwards `ref`.', props: [
        p('value / defaultValue', 'number', '0', 'Rating value (controlled / initial).'),
        p('onChange', '(value: number) => void', undefined, 'Called when the rating changes.'),
        p('onHoverChange', '(value: number | null) => void', undefined, 'Called when pointer hover preview changes.'),
        p('max', 'number', '5', 'Maximum scale value.'),
        p('precision', '1 | 0.5', '1', 'Step precision (whole or half icons).'),
        p('icon', "'star' | 'heart' | 'thumb' | ReactNode | ((state) => ReactNode)", "'star'", 'Built-in preset, custom icon, or render function.'),
        p('emptyIcon', 'ReactNode', undefined, 'Custom icon for the unfilled state.'),
        p('size', "'sm' | 'md' | 'lg' | number", "'md'", '20 / 28 / 36px, or any px number.'),
        p('color', "'primary' | 'secondary' | 'tertiary' | 'error' | 'success' | 'warning' | 'info'", "'warning'", 'Colour role for filled icons.'),
        p('animated', 'boolean', 'true', 'Hover and click pop animation (respects `prefers-reduced-motion`).'),
        p('clearable', 'boolean', 'false', 'Clicking the active value resets to `0`.'),
        p('readOnly', 'boolean', 'false', 'Display-only mode.'),
        p('disabled', 'boolean', 'false', 'Disable interaction.'),
        p('labels', 'string[]', undefined, 'Per-step accessible labels (1-indexed).'),
        p('showValue', 'boolean', 'false', 'Show numeric value beside the icons.'),
        p('name', 'string', undefined, 'Hidden input name for form submission.'),
      ]
    }],
    accessibility: [
      'Interactive mode uses `role="slider"` with `aria-valuemin`, `aria-valuemax`, `aria-valuenow` and `aria-valuetext`.',
      'Keyboard support: `ArrowRight`/`ArrowUp` increment by `precision`, `ArrowLeft`/`ArrowDown` decrement, `Home`/`End` jump to ends, and `0`/`Backspace`/`Delete` clear when `clearable` is true.',
      'Read-only mode renders as `role="img"` with an `aria-label` summarising the score.',
    ],
  },
  {
    slug: 'filter',
    title: 'Filter (BETA)',
    group: 'Buttons & Inputs',
    description: 'Generic client/server filter component powered by the headless `useFilterEngine` hook. Reuses TonalKit `Sidebar`, `Button` (with count badge), `Chip`, `RadioGroup`/`Radio`, and `Checkbox`.',
    imports: ['Filter', 'useFilterEngine'],
    notes: [
      '**BETA (V1):** Client-side filtering is active out of the box. In `mode="server"`, the hook/component skips local filtering and returns applied filter state so you can fetch from your API.',
      'Combining `SINGLE_SELECT` and `MULTI_SELECT` fields applies **AND** logic across fields and **OR** logic within a multi-select field.',
      'Use `useFilterEngine` directly when you only want the filtering and draft/applied state logic without the sidebar UI.',
    ],
    examples: [
      { title: 'Sidebar UI with chips and live results', description: 'Click **Filters** to open the drawer with `Radio` (`SINGLE_SELECT`) and `Checkbox` (`MULTI_SELECT`) controls. Draft changes apply only when clicking **Apply**.', layout: 'block', code: `() => {
  const items = [
    { id: 1, name: 'DataGrid', category: 'Display', status: 'beta' },
    { id: 2, name: 'ChatBot', category: 'Overlays', status: 'beta' },
    { id: 3, name: 'Button', category: 'Inputs', status: 'stable' },
    { id: 4, name: 'Rating', category: 'Inputs', status: 'stable' },
    { id: 5, name: 'TreeView', category: 'Navigation', status: 'stable' },
  ];
  const filters = [
    {
      field: 'status',
      label: 'Release status',
      type: 'SINGLE_SELECT',
      options: [
        { value: 'stable', label: 'Stable' },
        { value: 'beta', label: 'Beta' },
      ],
    },
    {
      field: 'category',
      label: 'Category',
      type: 'MULTI_SELECT',
      options: [
        { value: 'Inputs', label: 'Inputs' },
        { value: 'Display', label: 'Display' },
        { value: 'Navigation', label: 'Navigation' },
        { value: 'Overlays', label: 'Overlays' },
      ],
    },
  ];
  return (
    <Filter filters={filters} data={items}>
      {({ filteredData, totalAppliedCount }) => (
        <Stack spacing={2}>
          <span style={{ font: 'var(--tk-type-body-small)', color: 'var(--tk-color-on-surface-variant)' }}>
            Showing {filteredData.length} of {items.length} ({totalAppliedCount} active)
          </span>
          <Stack direction="row" spacing={2} wrap>
            {filteredData.map((it) => (
              <Chip key={it.id} variant="assist" size="sm">{it.name} · {it.status}</Chip>
            ))}
          </Stack>
        </Stack>
      )}
    </Filter>
  );
}` },
      { title: 'Headless useFilterEngine hook', description: 'Use `useFilterEngine` directly to build your own inline controls with draft/applied state.', layout: 'block', code: `() => {
  const data = [
    { id: 1, title: 'Design tokens', team: 'Core' },
    { id: 2, title: 'Docs site', team: 'DX' },
    { id: 3, title: 'Filter hook', team: 'Core' },
  ];
  const filters = [
    { field: 'team', label: 'Team', type: 'SINGLE_SELECT', options: [{ value: 'Core', label: 'Core' }, { value: 'DX', label: 'DX' }] },
  ];
  const engine = useFilterEngine({ filters, data });
  return (
    <Stack spacing={2}>
      <Stack direction="row" spacing={2} wrap>
        <Button size="sm" variant={engine.draftFilters.team === 'Core' ? 'filled' : 'outlined'} onClick={() => engine.toggleDraftOption('team', 'Core')}>Core</Button>
        <Button size="sm" variant={engine.draftFilters.team === 'DX' ? 'filled' : 'outlined'} onClick={() => engine.toggleDraftOption('team', 'DX')}>DX</Button>
        <Button size="sm" variant="tonal" onClick={() => engine.applyFilters()}>Apply ({engine.draftCount})</Button>
        <Button size="sm" variant="text" onClick={() => engine.clearAll()}>Clear</Button>
      </Stack>
      <span style={{ font: 'var(--tk-type-body-small)' }}>
        Results: {engine.filteredData.map((d) => d.title).join(', ') || 'None'}
      </span>
    </Stack>
  );
}` },
      { title: 'Configurable labels and actions', layout: 'block', code: `() => {
  const data = [{ id: 1, env: 'prod', name: 'API' }, { id: 2, env: 'staging', name: 'Worker' }];
  const filters = [
    { field: 'env', label: 'Environment', type: 'SINGLE_SELECT', options: [{ value: 'prod', label: 'Production' }, { value: 'staging', label: 'Staging' }] },
  ];
  return (
    <Filter
      filters={filters}
      data={data}
      buttonLabel="Refine results"
      title="Refine"
      clearAllLabel="Reset"
      applyLabel="Show results"
      showCloseButton={false}
    />
  );
}` },
    ],
    api: [
      { name: 'Filter<T>', description: 'Also accepts all native HTML attributes of the wrapper element, and forwards `ref`.', props: [
        p('filters', 'FilterDefinition<T>[]', undefined, 'Filter attributes (`field`, `label`, `type`, `options`, optional `getValue`).', true),
        p('data', 'T[]', '[]', 'Input dataset for `client` mode.'),
        p('mode', "'client' | 'server'", "'client'", 'Local client filtering or server-managed state.'),
        p('value / defaultValue / onChange', 'FilterState', '{}', 'Controlled or initial applied filters.'),
        p('onApply / onClear', '(result: FilterApplyResult<T>) => void / () => void', undefined, 'Callbacks fired on Apply and Clear All.'),
        p('buttonLabel / title', 'ReactNode', "'Filters'", 'Trigger button label and sidebar drawer heading.'),
        p('showClearAll / clearAllLabel', 'boolean / ReactNode', "true / 'Clear all'", 'Top-right Clear All button config.'),
        p('showCloseButton / closeLabel', 'boolean / ReactNode', "true / 'Close'", 'Bottom-left Close button config.'),
        p('applyLabel', 'ReactNode', "'Apply'", 'Bottom-right Apply button label.'),
        p('showChips / formatChipLabel', 'boolean / fn', 'true', 'Active filter chip display and formatting.'),
        p('open / defaultOpen / onOpenChange', 'boolean', 'false', 'Sidebar drawer open state.'),
        p('sidebarWidth', 'number', '320', 'Drawer width in px.'),
        p('children', '(result) => ReactNode', undefined, 'Optional render prop receiving `filteredData`, `totalAppliedCount`, `appliedFilters`, `activeChips`, `clearAll`.'),
      ] },
      { name: 'useFilterEngine<T>', description: 'Headless core hook returning `{ filteredData, appliedFilters, draftFilters, totalAppliedCount, draftCount, activeChips, hasPendingChanges, setDraftValue, toggleDraftOption, applyFilters, resetDraft, clearDraft, clearAll, removeFilter }`.', props: [
        p('filters', 'FilterDefinition<T>[]', undefined, 'Filter attribute definitions.', true),
        p('data', 'T[]', '[]', 'Input dataset (ignored for filtering in `server` mode).'),
        p('mode', "'client' | 'server'", "'client'", 'Filtering mode.'),
        p('value / defaultValue / onChange', 'FilterState', '{}', 'Applied filter state.'),
        p('onApply / onClear', 'function', undefined, 'Callbacks fired when applying or clearing.'),
      ] },
    ],
    accessibility: [
      'Reuses TonalKit `Sidebar` (modal drawer with focus trap and Escape to close), `RadioGroup`/`Radio` for single-select, and `Checkbox` for multi-select.',
      'Active filter chips are removable via click or keyboard (`Delete`/`Backspace`).',
    ],
  },
];
