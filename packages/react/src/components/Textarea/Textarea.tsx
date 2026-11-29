import { forwardRef, useCallback, useId, useRef, useState, type ChangeEvent, type TextareaHTMLAttributes } from 'react';
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import { mergeRefs } from '../../utils/refs';
import { cx } from '../../utils/cx';
import { FieldShell, type FieldChromeProps } from '../Input/FieldShell';

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'>, FieldChromeProps {
  /** Grow with the content up to `maxRows`. */
  autoResize?: boolean;
  /** Minimum visible rows. Default `3`. */
  minRows?: number;
  /** Maximum rows when `autoResize` is on. */
  maxRows?: number;
  /** Show a "length / maxLength" counter (needs `maxLength`). */
  showCounter?: boolean;
}

/** Multi-line text field with optional auto-resize and character counter. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { variant, label, helperText, error, disabled, startAdornment, endAdornment, fullWidth, size, autoResize, minRows = 3, maxRows, showCounter, id: idProp, value, defaultValue, onChange, onFocus, onBlur, maxLength, required, className, style, ...rest },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const helperId = `${id}-helper`;
  const inner = useRef<HTMLTextAreaElement>(null);
  const [focused, setFocused] = useState(false);
  const [innerValue, setInnerValue] = useState(String(defaultValue ?? ''));
  const controlled = value !== undefined;
  const current = controlled ? String(value ?? '') : innerValue;

  const resize = useCallback(() => {
    const el = inner.current;
    if (!el || !autoResize) return;
    const cs = getComputedStyle(el);
    const line = parseFloat(cs.lineHeight) || 24;
    const pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    el.style.height = 'auto';
    const max = maxRows ? line * maxRows + pad : Infinity;
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
  }, [autoResize, maxRows]);
  useIsomorphicLayoutEffect(resize, [resize, current]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    if (!controlled) setInnerValue(e.target.value);
    onChange?.(e);
  };

  return (
    <FieldShell
      id={id} helperId={helperId} variant={variant} label={label} helperText={helperText} error={error} disabled={disabled}
      startAdornment={startAdornment} endAdornment={endAdornment} fullWidth={fullWidth} size={size}
      focused={focused} filled={current.length > 0} multiline required={required} style={style}
      counter={showCounter && maxLength ? `${current.length} / ${maxLength}` : undefined}
    >
      <textarea
        ref={mergeRefs(ref, inner)}
        id={id}
        className={cx('tk-field__input', 'tk-field__textarea', autoResize && 'tk-field__textarea--auto', className)}
        rows={minRows}
        value={controlled ? value : undefined}
        defaultValue={controlled ? undefined : defaultValue}
        disabled={disabled}
        required={required}
        maxLength={maxLength}
        aria-invalid={error || undefined}
        aria-describedby={helperText ? helperId : undefined}
        onChange={handleChange}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        {...rest}
      />
    </FieldShell>
  );
});
