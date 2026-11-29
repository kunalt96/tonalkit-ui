import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { colorClass, type ColorRole } from '../../utils/colors';
import { cx } from '../../utils/cx';

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'content'> {
  /** Number shown in the badge. */
  count?: number;
  /** Custom badge content (overrides `count`). */
  content?: ReactNode;
  /** Show a small dot instead of a number. */
  dot?: boolean;
  /** Counts above `max` render as `max+`. Default `99`. */
  max?: number;
  /** Render the badge when `count` is 0. */
  showZero?: boolean;
  /** Hide the badge. */
  invisible?: boolean;
  color?: ColorRole;
  /** Corner of the child where the badge sits. Default `top-end`. */
  position?: 'top-end' | 'top-start' | 'bottom-end' | 'bottom-start';
  /** Use `circular` when the child is round (e.g. an Avatar) to hug its edge. */
  overlap?: 'rectangular' | 'circular';
  /** Screen reader text, e.g. "3 unread messages". */
  srLabel?: string;
  /** Element the badge is attached to. Without children the badge is rendered inline. */
  children?: ReactNode;
}

/** Small status descriptor: a count, a dot or custom content. */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { count, content, dot, max = 99, showZero, invisible, color = 'error', position = 'top-end', overlap = 'rectangular', srLabel, children, className, ...rest },
  ref,
) {
  const hidden = invisible || (!dot && content === undefined && (count === undefined || (count === 0 && !showZero)));
  let text: ReactNode = content;
  if (text === undefined && count !== undefined) text = count > max ? `${max}+` : String(count);
  const anchored = children !== undefined;
  const bubbleClass = cx('tk-badge', dot && 'tk-badge--dot', hidden && 'tk-badge--hidden', anchored && 'tk-badge--anchored', anchored && `tk-badge--${position}`, overlap === 'circular' && 'tk-badge--circular', colorClass(color), !anchored && className);
  const inner = (
    <>
      {!dot && text}
      {srLabel && !hidden ? <span className="tk-visually-hidden">{srLabel}</span> : null}
    </>
  );
  if (!anchored) {
    return <span ref={ref} className={bubbleClass} {...rest}>{inner}</span>;
  }
  return (
    <span ref={ref} className={cx('tk-badge-anchor', className)} {...rest}>
      {children}
      <span className={bubbleClass}>{inner}</span>
    </span>
  );
});
