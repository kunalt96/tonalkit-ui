import { forwardRef, type CSSProperties, type ElementType, type HTMLAttributes } from 'react';
import type { Breakpoint } from '../theme/tokens';
import { breakpointKeys } from '../theme/tokens';
import { cx } from '../utils/cx';

type Span = number | 'auto';

export interface GridProps extends HTMLAttributes<HTMLElement> {
  /** Number of columns. Default `12`. */
  columns?: number;
  /** Gap in spacing units (1 unit = 4px by default) for rows and columns. Default `4` (16px). */
  gap?: number;
  rowGap?: number;
  columnGap?: number;
  alignItems?: CSSProperties['alignItems'];
  justifyItems?: CSSProperties['justifyItems'];
  as?: ElementType;
}

const unit = (n: number) => `calc(var(--tk-space, 4px) * ${n})`;

/** CSS grid container with a 12 column (configurable) layout. Use with `Col`. */
export const Grid = forwardRef<HTMLElement, GridProps>(function Grid(
  { columns = 12, gap = 4, rowGap, columnGap, alignItems, justifyItems, as: Tag = 'div', className, style, ...rest },
  ref,
) {
  const s = {
    '--tk-grid-cols': columns,
    '--tk-grid-row-gap': unit(rowGap ?? gap),
    '--tk-grid-col-gap': unit(columnGap ?? gap),
    alignItems,
    justifyItems,
    ...style,
  } as CSSProperties;
  return <Tag ref={ref} className={cx('tk-grid', className)} style={s} {...rest} />;
});

export interface ColProps extends HTMLAttributes<HTMLElement> {
  /** Columns to span at every size (same as `xs`). */
  span?: Span;
  xs?: Span;
  sm?: Span;
  md?: Span;
  lg?: Span;
  xl?: Span;
  /** Columns to skip before this item. A number applies from `xs`; an object sets it per breakpoint. */
  offset?: number | Partial<Record<Breakpoint, number>>;
  /** Span the full row. */
  full?: boolean;
  as?: ElementType;
}

/** Grid item. Spans are 1–12 and can differ per breakpoint (mobile first). */
export const Col = forwardRef<HTMLElement, ColProps>(function Col(
  { span, xs, sm, md, lg, xl, offset, full, as: Tag = 'div', className, style, ...rest },
  ref,
) {
  const spans: Record<Breakpoint, Span | undefined> = { xs: xs ?? span, sm, md, lg, xl };
  const offsets: Partial<Record<Breakpoint, number>> = typeof offset === 'number' ? { xs: offset } : offset ?? {};
  const classes: string[] = [];
  for (const bp of breakpointKeys) {
    const v = spans[bp];
    if (v !== undefined) classes.push(v === 'auto' ? `tk-col-${bp}-auto` : `tk-col-${bp}-${Math.min(12, Math.max(1, v))}`);
    const o = offsets[bp];
    if (o !== undefined) classes.push(`tk-col-offset-${bp}-${Math.min(11, Math.max(0, o))}`);
  }
  return (
    <Tag
      ref={ref}
      className={cx('tk-col', full && 'tk-col--full', classes, className)}
      style={{ minWidth: 0, ...style }}
      {...rest}
    />
  );
});
