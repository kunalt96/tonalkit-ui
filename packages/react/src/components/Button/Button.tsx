import { forwardRef, type ButtonHTMLAttributes, type ElementType, type ReactNode } from 'react';
import { colorClass, type ColorRole } from '../../utils/colors';
import { cx } from '../../utils/cx';
import { Badge } from '../Badge/Badge';
import { Spinner } from '../Loader/Loader';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
  /** Visual emphasis. Default `filled`. */
  variant?: 'filled' | 'tonal' | 'elevated' | 'outlined' | 'text';
  size?: 'sm' | 'md' | 'lg';
  /** Colour role. Default `primary`. */
  color?: ColorRole;
  /** Icon before the label. */
  startIcon?: ReactNode;
  /** Icon after the label. */
  endIcon?: ReactNode;
  /** Show a spinner and block interaction. */
  loading?: boolean;
  /** Stretch to the width of the container. */
  fullWidth?: boolean;
  /** Square/circular button containing only an icon. Remember `aria-label`. */
  iconOnly?: boolean;
  shape?: 'round' | 'square';
  /** Toggle button state. When defined the button gets `aria-pressed`. */
  selected?: boolean;
  /** Badge on the button's corner: a number, text, or `true` for a dot. */
  badge?: number | string | boolean;
  /** Render as another element, e.g. `a` or a router `Link`. */
  as?: ElementType;
  href?: string;
  target?: string;
  rel?: string;
}

/** Triggers an action. Five Material emphasis levels, icons, loading and badge support. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'filled', size = 'md', color = 'primary', startIcon, endIcon, loading, fullWidth, iconOnly, shape = 'round', selected, badge, as: Tag = 'button', className, children, disabled, type, onClick, ...rest },
  ref,
) {
  const isButton = Tag === 'button';
  const inactive = disabled || loading;
  return (
    <Tag
      ref={ref}
      className={cx('tk-btn', `tk-btn--${variant}`, `tk-btn--${size}`, colorClass(color), iconOnly && 'tk-btn--icon', shape === 'square' && 'tk-btn--square', fullWidth && 'tk-btn--full', selected && 'tk-btn--selected', loading && 'tk-btn--loading', (startIcon || loading) && !iconOnly && 'tk-btn--has-start', endIcon && !iconOnly && 'tk-btn--has-end', className)}
      type={isButton ? type ?? 'button' : undefined}
      disabled={isButton ? inactive : undefined}
      aria-disabled={!isButton && inactive ? true : undefined}
      aria-busy={loading || undefined}
      aria-pressed={selected === undefined ? undefined : selected}
      onClick={inactive ? undefined : onClick}
      {...rest}
    >
      {loading ? <Spinner size={size === 'lg' ? 24 : 18} className="tk-btn__spinner" /> : startIcon ? <span className="tk-btn__icon">{startIcon}</span> : null}
      {children !== undefined && children !== null && !iconOnly ? <span className="tk-btn__label">{children}</span> : iconOnly && !loading ? <span className="tk-btn__icon">{children}</span> : null}
      {endIcon && !iconOnly ? <span className="tk-btn__icon">{endIcon}</span> : null}
      {badge !== undefined && badge !== false ? (
        <Badge className="tk-btn__badge" dot={badge === true} content={badge === true ? undefined : String(badge)} />
      ) : null}
    </Tag>
  );
});
