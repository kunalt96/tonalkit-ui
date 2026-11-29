import { forwardRef, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon/Icon';

export interface ChipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  /** Material chip type. `filter` chips show a check when selected; `input` chips are usually deletable. */
  variant?: 'assist' | 'filter' | 'input' | 'suggestion';
  /** Selected state (filter / input chips). */
  selected?: boolean;
  /** Makes the chip clickable. */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Shows a remove (×) button and calls this when pressed. */
  onDelete?: (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => void;
  /** Leading icon. */
  icon?: ReactNode;
  /** Leading avatar (replaces `icon`). */
  avatar?: ReactNode;
  /** Raised chip with a shadow instead of an outline. */
  elevated?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

/** Compact element for filters, input tokens, suggestions and actions. */
export const Chip = forwardRef<HTMLDivElement, ChipProps>(function Chip(
  { variant = 'assist', selected, onClick, onDelete, icon, avatar, elevated, disabled, size = 'md', className, children, ...rest },
  ref,
) {
  const interactive = !!onClick || variant === 'filter';
  const leading = avatar ? <span className="tk-chip__avatar">{avatar}</span> : variant === 'filter' && selected ? <Icon name="check" size={18} /> : icon ? <span className="tk-chip__icon">{icon}</span> : null;
  const main = (
    <>
      {leading}
      <span className="tk-chip__label">{children}</span>
    </>
  );
  return (
    <div
      ref={ref}
      className={cx('tk-chip', `tk-chip--${variant}`, `tk-chip--${size}`, selected && 'tk-chip--selected', elevated && 'tk-chip--elevated', disabled && 'tk-chip--disabled', onDelete && 'tk-chip--deletable', leading && 'tk-chip--has-leading', className)}
      {...rest}
    >
      {interactive ? (
        <button type="button" className="tk-chip__main" disabled={disabled} aria-pressed={variant === 'filter' || selected !== undefined ? !!selected : undefined} onClick={onClick}>
          {main}
        </button>
      ) : (
        <span className="tk-chip__main">{main}</span>
      )}
      {onDelete ? (
        <button
          type="button"
          className="tk-chip__delete"
          disabled={disabled}
          aria-label="Remove"
          onClick={onDelete}
        >
          <Icon name="close" size={18} />
        </button>
      ) : null}
    </div>
  );
});
