import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { colorClass, type ColorRole } from '../../utils/colors';
import { cx } from '../../utils/cx';

const clamp = (n: number) => Math.min(100, Math.max(0, n));

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Progress 0–100. Omit (or set `indeterminate`) for an unknown duration. */
  value?: number;
  /** Secondary "buffer" value 0–100 shown behind the bar. */
  buffer?: number;
  indeterminate?: boolean;
  color?: ColorRole;
  /** Thickness: `sm` 4px, `md` 8px, `lg` 12px. Default `sm`. */
  size?: 'sm' | 'md' | 'lg';
  /** Show the percentage to the right of the bar. */
  showValue?: boolean;
  /** Accessible label. */
  label?: string;
}

/** Linear progress indicator (determinate, buffer or indeterminate). */
export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(function ProgressBar(
  { value, buffer, indeterminate, color, size = 'sm', showValue, label, className, ...rest },
  ref,
) {
  const unknown = indeterminate || value === undefined;
  const v = clamp(value ?? 0);
  return (
    <div ref={ref} className={cx('tk-progress', `tk-progress--${size}`, colorClass(color), className)} {...rest}>
      <div
        className={cx('tk-progress__track', unknown && 'tk-progress__track--indeterminate')}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={unknown ? undefined : v}
      >
        {buffer !== undefined && !unknown ? <span className="tk-progress__buffer" style={{ width: `${clamp(buffer)}%` }} /> : null}
        <span className="tk-progress__bar" style={unknown ? undefined : { width: `${v}%` }} />
        {unknown ? <span className="tk-progress__bar tk-progress__bar--2" /> : null}
      </div>
      {showValue && !unknown ? <span className="tk-progress__value">{Math.round(v)}%</span> : null}
    </div>
  );
});

export interface ProgressCircleProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  indeterminate?: boolean;
  color?: ColorRole;
  /** Diameter in px. Default `48`. */
  size?: number;
  /** Stroke width in px. Default `4`. */
  thickness?: number;
  /** Show the percentage in the centre. */
  showValue?: boolean;
  label?: string;
}

/** Circular progress indicator. */
export const ProgressCircle = forwardRef<HTMLDivElement, ProgressCircleProps>(function ProgressCircle(
  { value, indeterminate, color, size = 48, thickness = 4, showValue, label, className, style, ...rest },
  ref,
) {
  const unknown = indeterminate || value === undefined;
  const v = clamp(value ?? 0);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div
      ref={ref}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={unknown ? undefined : v}
      className={cx('tk-progress-circle', unknown && 'tk-progress-circle--indeterminate', colorClass(color), className)}
      style={{ width: size, height: size, ...style } as CSSProperties}
      {...rest}
    >
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true">
        <circle className="tk-progress-circle__track" cx={size / 2} cy={size / 2} r={r} strokeWidth={thickness} />
        <circle
          className="tk-progress-circle__bar"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={thickness}
          strokeDasharray={unknown ? `${c * 0.25} ${c}` : c}
          strokeDashoffset={unknown ? 0 : c * (1 - v / 100)}
        />
      </svg>
      {showValue && !unknown ? <span className="tk-progress-circle__value">{Math.round(v)}%</span> : null}
    </div>
  );
});
