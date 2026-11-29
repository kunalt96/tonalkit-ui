import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { colorClass, type ColorRole } from '../../utils/colors';
import { cx } from '../../utils/cx';

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  /** Diameter in px or `sm` (16) / `md` (24) / `lg` (40). Default `md`. */
  size?: 'sm' | 'md' | 'lg' | number;
  color?: ColorRole;
  /** Accessible label. Default "Loading". */
  label?: string;
}

const sizes = { sm: 16, md: 24, lg: 40 };

/** Circular indeterminate spinner. */
export const Spinner = forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { size = 'md', color, label = 'Loading', className, style, ...rest },
  ref,
) {
  const px = typeof size === 'number' ? size : sizes[size];
  return (
    <span
      ref={ref}
      role="progressbar"
      aria-label={label}
      className={cx('tk-spinner', colorClass(color), className)}
      style={{ '--tk-spinner-size': `${px}px`, ...style } as CSSProperties}
      {...rest}
    >
      <svg viewBox="0 0 48 48" focusable="false" aria-hidden="true"><circle cx="24" cy="24" r="20" /></svg>
    </span>
  );
});

export interface LoaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Animation style. Default `spinner`. */
  variant?: 'spinner' | 'dots' | 'bars' | 'pulse';
  size?: 'sm' | 'md' | 'lg';
  color?: ColorRole;
  /** Text shown next to the loader (also used as the accessible label). */
  label?: string;
}

/** Loading indicators in several styles. */
export const Loader = forwardRef<HTMLDivElement, LoaderProps>(function Loader(
  { variant = 'spinner', size = 'md', color, label, className, ...rest },
  ref,
) {
  return (
    <div ref={ref} role="status" aria-live="polite" className={cx('tk-loader', `tk-loader--${size}`, colorClass(color), className)} {...rest}>
      {variant === 'spinner' ? (
        <Spinner size={size} color={color} label={label ?? 'Loading'} />
      ) : (
        <span className={cx('tk-loader__anim', `tk-loader__anim--${variant}`)} aria-hidden="true">
          <i /><i /><i />
        </span>
      )}
      {label ? <span className="tk-loader__label">{label}</span> : <span className="tk-visually-hidden">Loading</span>}
    </div>
  );
});
