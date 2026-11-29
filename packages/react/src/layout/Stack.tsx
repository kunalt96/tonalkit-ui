import { Children, Fragment, forwardRef, isValidElement, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../utils/cx';

export interface StackProps extends HTMLAttributes<HTMLElement> {
  /** Main axis direction. Default `column`. */
  direction?: 'row' | 'column';
  /** Space between children in spacing units (1 unit = 4px by default). Default `2`. */
  spacing?: number;
  alignItems?: CSSProperties['alignItems'];
  justifyContent?: CSSProperties['justifyContent'];
  /** Allow children to wrap onto multiple lines. */
  wrap?: boolean;
  /** Element rendered between each pair of children, e.g. `<Divider />`. */
  divider?: ReactNode;
  as?: ElementType;
}

/** One-dimensional flex layout with consistent spacing. */
export const Stack = forwardRef<HTMLElement, StackProps>(function Stack(
  { direction = 'column', spacing = 2, alignItems, justifyContent, wrap, divider, as: Tag = 'div', className, style, children, ...rest },
  ref,
) {
  const items = Children.toArray(children);
  const content = divider
    ? items.flatMap((child, i) => {
        const key = isValidElement(child) && child.key != null ? String(child.key) : String(i);
        return i === 0 ? [<Fragment key={key}>{child}</Fragment>] : [<Fragment key={`d-${key}`}>{divider}</Fragment>, <Fragment key={key}>{child}</Fragment>];
      })
    : items;
  return (
    <Tag
      ref={ref}
      className={cx('tk-stack', `tk-stack--${direction}`, wrap && 'tk-stack--wrap', className)}
      style={{ gap: `calc(var(--tk-space, 4px) * ${spacing})`, alignItems, justifyContent, ...style }}
      {...rest}
    >
      {content}
    </Tag>
  );
});
