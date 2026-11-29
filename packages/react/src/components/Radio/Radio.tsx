import { createContext, forwardRef, useContext, useId, type HTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { colorClass, type ColorRole } from '../../utils/colors';
import { cx } from '../../utils/cx';

interface GroupCtx { name: string; value: string | undefined; onChange: (v: string) => void; disabled?: boolean; color?: ColorRole }
const RadioGroupContext = createContext<GroupCtx | null>(null);

export interface RadioGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Selected value (controlled). */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Shared `name` of the inputs. Generated when omitted. */
  name?: string;
  /** Group label shown above the options. */
  label?: ReactNode;
  orientation?: 'vertical' | 'horizontal';
  disabled?: boolean;
  color?: ColorRole;
}

/** Groups Radio buttons and manages the selected value. */
export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  { value, defaultValue, onChange, name, label, orientation = 'vertical', disabled, color, className, children, ...rest },
  ref,
) {
  const autoName = useId();
  const labelId = useId();
  const [current, setCurrent] = useControllableState<string | undefined>({ value, defaultValue, onChange: (v) => v !== undefined && onChange?.(v) });
  return (
    <RadioGroupContext.Provider value={{ name: name ?? autoName, value: current, onChange: (v) => setCurrent(v), disabled, color }}>
      <div ref={ref} role="radiogroup" aria-labelledby={label ? labelId : undefined} className={cx('tk-radio-group', `tk-radio-group--${orientation}`, className)} {...rest}>
        {label ? <div id={labelId} className="tk-radio-group__label">{label}</div> : null}
        <div className="tk-radio-group__items">{children}</div>
      </div>
    </RadioGroupContext.Provider>
  );
});

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value'> {
  /** Value reported to the RadioGroup. */
  value: string;
  label?: ReactNode;
  description?: ReactNode;
  color?: ColorRole;
}

/** Single choice from a set. Use inside `RadioGroup`. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { value, label, description, color, className, id: idProp, disabled, checked, onChange, name, ...rest },
  ref,
) {
  const group = useContext(RadioGroupContext);
  const autoId = useId();
  const id = idProp ?? autoId;
  const isDisabled = disabled ?? group?.disabled;
  return (
    <label className={cx('tk-radio', colorClass(color ?? group?.color), isDisabled && 'tk-radio--disabled', className)} htmlFor={id}>
      <span className="tk-radio__control">
        <input
          ref={ref}
          id={id}
          type="radio"
          className="tk-radio__input"
          name={group?.name ?? name}
          value={value}
          disabled={isDisabled}
          checked={group ? group.value === value : checked}
          onChange={(e) => { if (group) group.onChange(value); onChange?.(e); }}
          {...rest}
        />
        <span className="tk-radio__circle" aria-hidden="true" />
      </span>
      {label || description ? (
        <span className="tk-radio__text">
          {label ? <span className="tk-radio__label">{label}</span> : null}
          {description ? <span className="tk-radio__desc">{description}</span> : null}
        </span>
      ) : null}
    </label>
  );
});
