import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** Shape of the placeholder. Default `text`. */
  variant?: 'text' | 'rect' | 'rounded' | 'circle';
  width?: number | string;
  height?: number | string;
  /** Animation style, or `false` for none. Default `pulse`. */
  animation?: 'pulse' | 'wave' | false;
  /** For `text`: number of lines. The last line is shorter. */
  lines?: number;
}

/** Placeholder shown while content loads. */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { variant = 'text', width, height, animation = 'pulse', lines = 1, className, style, ...rest },
  ref,
) {
  const base = cx('tk-skeleton', `tk-skeleton--${variant}`, animation && `tk-skeleton--${animation}`);
  if (variant === 'text' && lines > 1) {
    return (
      <div ref={ref} aria-hidden="true" className={cx('tk-skeleton-lines', className)} style={style} {...rest}>
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className={base} style={{ width: i === lines - 1 ? '60%' : width, height } as CSSProperties} />
        ))}
      </div>
    );
  }
  return <div ref={ref} aria-hidden="true" className={cx(base, className)} style={{ width, height, ...style }} {...rest} />;
});
