import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface FieldChromeProps {
  /** Visual style. Default `outlined`. */
  variant?: 'outlined' | 'filled';
  /** Floating label. */
  label?: ReactNode;
  /** Helper or error message below the field. */
  helperText?: ReactNode;
  /** Error state. */
  error?: boolean;
  disabled?: boolean;
  /** Element placed before the input, e.g. an Icon. */
  startAdornment?: ReactNode;
  /** Element placed after the input, e.g. an Icon or button. */
  endAdornment?: ReactNode;
  fullWidth?: boolean;
  /** `sm` = 40px high. Default `md` = 56px. */
  size?: 'sm' | 'md';
}

interface ShellProps extends FieldChromeProps {
  id: string;
  focused: boolean;
  filled: boolean;
  multiline?: boolean;
  required?: boolean;
  counter?: ReactNode;
  helperId: string;
  className?: string;
  style?: React.CSSProperties;
  children: ReactNode;
  onContainerMouseDown?: React.MouseEventHandler<HTMLDivElement>;
}

/** Shared visual frame (label, outline, adornments, helper text) for Input, Textarea and InputTags. */
export function FieldShell({
  id, variant = 'outlined', label, helperText, error, disabled, startAdornment, endAdornment, fullWidth, size = 'md',
  focused, filled, multiline, required, counter, helperId, className, style, children, onContainerMouseDown,
}: ShellProps) {
  const floating = focused || filled;
  return (
    <div
      className={cx('tk-field', `tk-field--${variant}`, `tk-field--${size}`, floating && 'tk-field--float', focused && 'tk-field--focused', error && 'tk-field--error', disabled && 'tk-field--disabled', fullWidth && 'tk-field--full', multiline && 'tk-field--multiline', !!label && 'tk-field--has-label', className)}
      style={style}
    >
      <div className="tk-field__container" onMouseDown={onContainerMouseDown}>
        {startAdornment ? <span className="tk-field__adorn tk-field__adorn--start">{startAdornment}</span> : null}
        <div className="tk-field__control">
          {children}
          {label ? (
            <label className="tk-field__label" htmlFor={id}>
              {label}{required ? ' *' : ''}
            </label>
          ) : null}
        </div>
        {endAdornment ? <span className="tk-field__adorn tk-field__adorn--end">{endAdornment}</span> : null}
        {variant === 'outlined' ? (
          <fieldset className="tk-field__outline" aria-hidden="true">
            <legend className="tk-field__legend">{label ? <span>{label}{required ? ' *' : ''}</span> : null}</legend>
          </fieldset>
        ) : (
          <span className="tk-field__indicator" aria-hidden="true" />
        )}
      </div>
      {helperText || counter ? (
        <div className="tk-field__footer">
          <span id={helperId} className="tk-field__helper">{helperText}</span>
          {counter ? <span className="tk-field__counter">{counter}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
