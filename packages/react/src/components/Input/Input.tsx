import { forwardRef, useId, useRef, useState, type ChangeEvent, type InputHTMLAttributes } from 'react';
import { mergeRefs } from '../../utils/refs';
import { Icon } from '../Icon/Icon';
import { FieldShell, type FieldChromeProps } from './FieldShell';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'>, FieldChromeProps {
  /** Show a clear (×) button while the field has a value. */
  clearable?: boolean;
  /** Called after the clear button is pressed. */
  onClear?: () => void;
  /** Show a "length / maxLength" counter (needs `maxLength`). */
  showCounter?: boolean;
  /** Class applied to the outer wrapper element (`className` targets the native input). */
  wrapperClassName?: string;
}

function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

/** Single-line text field with floating label, adornments, helper text and validation state. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { variant, label, helperText, error, disabled, startAdornment, endAdornment, fullWidth, size, clearable, onClear, showCounter, wrapperClassName, id: idProp, type = 'text', value, defaultValue, onChange, onFocus, onBlur, maxLength, required, className, style, ...rest },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const helperId = `${id}-helper`;
  const inner = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [innerValue, setInnerValue] = useState(String(defaultValue ?? ''));
  const [reveal, setReveal] = useState(false);
  const controlled = value !== undefined;
  const current = controlled ? String(value ?? '') : innerValue;
  const isPassword = type === 'password';

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!controlled) setInnerValue(e.target.value);
    onChange?.(e);
  };

  const trailing = (
    <>
      {clearable && current && !disabled ? (
        <button type="button" className="tk-field__action" aria-label="Clear" tabIndex={-1} onClick={() => { if (inner.current) setNativeValue(inner.current, ''); inner.current?.focus(); onClear?.(); }}>
          <Icon name="close" size={20} />
        </button>
      ) : null}
      {isPassword ? (
        <button type="button" className="tk-field__action" aria-label={reveal ? 'Hide password' : 'Show password'} aria-pressed={reveal} onClick={() => setReveal((r) => !r)} disabled={disabled}>
          <Icon name={reveal ? 'visibility-off' : 'visibility'} size={20} />
        </button>
      ) : null}
      {endAdornment}
    </>
  );
  const hasTrailing = (clearable && current) || isPassword || endAdornment;

  return (
    <FieldShell
      id={id} helperId={helperId} variant={variant} label={label} helperText={helperText} error={error} disabled={disabled}
      startAdornment={startAdornment} endAdornment={hasTrailing ? trailing : undefined} fullWidth={fullWidth} size={size}
      focused={focused} filled={current.length > 0} required={required} className={wrapperClassName} style={style}
      counter={showCounter && maxLength ? `${current.length} / ${maxLength}` : undefined}
      onContainerMouseDown={(e) => { if (e.target !== inner.current && !(e.target as HTMLElement).closest('button')) { e.preventDefault(); inner.current?.focus(); } }}
    >
      <input
        ref={mergeRefs(ref, inner)}
        id={id}
        className={['tk-field__input', className].filter(Boolean).join(' ')}
        type={isPassword && reveal ? 'text' : type}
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
