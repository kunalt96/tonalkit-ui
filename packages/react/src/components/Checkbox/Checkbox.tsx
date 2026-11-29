import { forwardRef, useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { colorClass, type ColorRole } from '../../utils/colors';
import { cx } from '../../utils/cx';
import { mergeRefs } from '../../utils/refs';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  /** Visible label. */
  label?: ReactNode;
  /** Secondary text under the label. */
  description?: ReactNode;
  /** Partially selected (e.g. "select all" with some children selected). */
  indeterminate?: boolean;
  error?: boolean;
  color?: ColorRole;
  /** Place the label before the box. */
  labelPlacement?: 'end' | 'start';
}

/** Binary (or tri-state) selection control. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, indeterminate, error, color, labelPlacement = 'end', className, id: idProp, disabled, ...rest },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const inner = useRef<HTMLInputElement>(null);
  useEffect(() => { if (inner.current) inner.current.indeterminate = !!indeterminate; }, [indeterminate]);
  return (
    <label className={cx('tk-check', colorClass(error ? 'error' : color), labelPlacement === 'start' && 'tk-check--reverse', disabled && 'tk-check--disabled', className)} htmlFor={id}>
      <span className="tk-check__control">
        <input ref={mergeRefs(ref, inner)} id={id} type="checkbox" className="tk-check__input" disabled={disabled} aria-invalid={error || undefined} {...rest} />
        <span className="tk-check__box" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="tk-check__mark"><path className="tk-check__tick" d="M5 12.5l4.5 4.5L19 7.5" /><path className="tk-check__dash" d="M6 12h12" /></svg>
        </span>
      </span>
      {label || description ? (
        <span className="tk-check__text">
          {label ? <span className="tk-check__label">{label}</span> : null}
          {description ? <span className="tk-check__desc">{description}</span> : null}
        </span>
      ) : null}
    </label>
  );
});
