import { forwardRef, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { Chip } from '../Chip/Chip';
import { FieldShell, type FieldChromeProps } from '../Input/FieldShell';

export interface InputTagsProps extends FieldChromeProps {
  /** Controlled list of tags. */
  value?: string[];
  /** Initial tags when uncontrolled. */
  defaultValue?: string[];
  /** Called with the new list whenever a tag is added or removed. */
  onChange?: (tags: string[]) => void;
  placeholder?: string;
  /** Keys that commit the current text as a tag. Default `['Enter', ',']`. */
  delimiters?: string[];
  /** Maximum number of tags. */
  max?: number;
  /** Allow the same tag twice. Default `false`. */
  allowDuplicates?: boolean;
  /** Return `false` (or an error string) to reject a tag. */
  validate?: (tag: string) => boolean | string;
  /** Add the pending text as a tag when the field loses focus. Default `true`. */
  addOnBlur?: boolean;
  /** Called when a tag was rejected (duplicate, max, or failed validation). */
  onReject?: (tag: string, reason: 'duplicate' | 'max' | 'invalid') => void;
  id?: string;
  name?: string;
  className?: string;
}

/** Text field that turns typed values into removable tags (chips). */
export const InputTags = forwardRef<HTMLInputElement, InputTagsProps>(function InputTags(
  { value, defaultValue = [], onChange, placeholder, delimiters = ['Enter', ','], max, allowDuplicates = false, validate, addOnBlur = true, onReject, variant, label, helperText, error, disabled, startAdornment, endAdornment, fullWidth, size, id: idProp, name, className },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [tags, setTags] = useControllableState<string[]>({ value, defaultValue, onChange });
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [invalid, setInvalid] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const commit = (raw: string) => {
    const tag = raw.trim();
    if (!tag) return false;
    if (max !== undefined && tags.length >= max) { onReject?.(tag, 'max'); return false; }
    if (!allowDuplicates && tags.includes(tag)) { onReject?.(tag, 'duplicate'); return false; }
    if (validate) {
      const res = validate(tag);
      if (res !== true) { setInvalid(typeof res === 'string' ? res : 'Invalid value'); onReject?.(tag, 'invalid'); return false; }
    }
    setInvalid(null);
    setTags([...tags, tag]);
    return true;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (delimiters.includes(e.key)) {
      if (text.trim()) {
        e.preventDefault();
        if (commit(text)) setText('');
      } else if (e.key === ',') e.preventDefault();
    } else if (e.key === 'Backspace' && !text && tags.length) {
      setTags(tags.slice(0, -1));
    }
  };
  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (!/[,\n]/.test(pasted)) return;
    e.preventDefault();
    let next = [...tags];
    for (const part of pasted.split(/[,\n]/)) {
      const t = part.trim();
      if (!t || (max !== undefined && next.length >= max) || (!allowDuplicates && next.includes(t))) continue;
      if (validate && validate(t) !== true) continue;
      next = [...next, t];
    }
    setTags(next);
  };

  const helperId = `${id}-helper`;
  const message = invalid ?? helperText;
  return (
    <FieldShell
      id={id} helperId={helperId} variant={variant} label={label} helperText={message} error={error || !!invalid} disabled={disabled}
      startAdornment={startAdornment} endAdornment={endAdornment} fullWidth={fullWidth} size={size} className={className}
      focused={focused} filled={tags.length > 0 || text.length > 0} multiline
      counter={max !== undefined ? `${tags.length} / ${max}` : undefined}
      onContainerMouseDown={(e) => { if (!(e.target as HTMLElement).closest('button')) { e.preventDefault(); inputRef.current?.focus(); } }}
    >
      <div className="tk-field__tags">
        {tags.map((tag, i) => (
          <Chip key={`${tag}-${i}`} variant="input" size="md" disabled={disabled} onDelete={() => setTags(tags.filter((_, j) => j !== i))}>
            {tag}
          </Chip>
        ))}
        <input
          ref={(node) => { inputRef.current = node; if (typeof ref === 'function') ref(node); else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = node; }}
          id={id}
          name={name}
          className="tk-field__input"
          value={text}
          disabled={disabled}
          placeholder={placeholder}
          autoComplete="off"
          aria-invalid={error || !!invalid || undefined}
          aria-describedby={message ? helperId : undefined}
          onChange={(e) => { setText(e.target.value); if (invalid) setInvalid(null); }}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onFocus={() => setFocused(true)}
          onBlur={() => { setFocused(false); if (addOnBlur && text.trim() && commit(text)) setText(''); }}
        />
      </div>
    </FieldShell>
  );
});
