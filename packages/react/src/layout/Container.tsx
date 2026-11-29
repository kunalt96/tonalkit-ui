import { forwardRef, type ElementType, type HTMLAttributes } from 'react';
import { cx } from '../utils/cx';

export interface ContainerProps extends HTMLAttributes<HTMLElement> {
  /** Maximum width, aligned with the Material window size classes. `false` = fluid. Default `lg`. */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | false;
  /** Remove the horizontal padding. */
  disableGutters?: boolean;
  /** Element to render. Default `div`. */
  as?: ElementType;
}

/** Centers content horizontally with a responsive max-width and gutters. */
export const Container = forwardRef<HTMLElement, ContainerProps>(function Container(
  { maxWidth = 'lg', disableGutters, as: Tag = 'div', className, ...rest },
  ref,
) {
  return (
    <Tag
      ref={ref}
      className={cx('tk-container', maxWidth ? `tk-container--${maxWidth}` : 'tk-container--fluid', disableGutters && 'tk-container--disable-gutters', className)}
      {...rest}
    />
  );
});
