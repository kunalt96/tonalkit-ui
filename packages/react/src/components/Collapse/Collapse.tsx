import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';

export interface CollapseProps extends HTMLAttributes<HTMLDivElement> {
  /** Whether the content is expanded. */
  open: boolean;
}

/** Animates height between 0 and the content height. Collapsed content is hidden from keyboard and screen readers. */
export const Collapse = forwardRef<HTMLDivElement, CollapseProps>(function Collapse({ open, className, children, ...rest }, ref) {
  return (
    <div ref={ref} className={cx('tk-collapse', open && 'tk-collapse--open', className)} aria-hidden={!open} {...rest}>
      <div className="tk-collapse__inner">{children}</div>
    </div>
  );
});
