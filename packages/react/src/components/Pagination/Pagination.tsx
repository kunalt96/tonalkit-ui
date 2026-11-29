import { forwardRef, useMemo, type HTMLAttributes } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon/Icon';

export type PaginationItem = number | 'prev' | 'next' | 'first' | 'last' | 'start-ellipsis' | 'end-ellipsis';

const range = (start: number, end: number) => Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);

/** Headless logic: the list of items (pages, ellipses, prev/next) for a pager. */
export function usePagination({ count, page, siblingCount = 1, boundaryCount = 1, showFirstLast = false }: { count: number; page: number; siblingCount?: number; boundaryCount?: number; showFirstLast?: boolean }): PaginationItem[] {
  return useMemo(() => {
    const startPages = range(1, Math.min(boundaryCount, count));
    const endPages = range(Math.max(count - boundaryCount + 1, boundaryCount + 1), count);
    const siblingsStart = Math.max(Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1), boundaryCount + 2);
    const siblingsEnd = Math.min(Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2), endPages.length > 0 ? endPages[0]! - 2 : count - 1);
    const items: PaginationItem[] = [
      ...(showFirstLast ? (['first'] as const) : []),
      'prev',
      ...startPages,
      ...(siblingsStart > boundaryCount + 2 ? (['start-ellipsis'] as const) : boundaryCount + 1 < count - boundaryCount ? [boundaryCount + 1] : []),
      ...range(siblingsStart, siblingsEnd),
      ...(siblingsEnd < count - boundaryCount - 1 ? (['end-ellipsis'] as const) : count - boundaryCount > boundaryCount ? [count - boundaryCount] : []),
      ...endPages,
      'next',
      ...(showFirstLast ? (['last'] as const) : []),
    ];
    return items;
  }, [count, page, siblingCount, boundaryCount, showFirstLast]);
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange' | 'defaultValue'> {
  /** Total number of pages. */
  count: number;
  /** Current page, 1-based (controlled). */
  page?: number;
  defaultPage?: number;
  onChange?: (page: number) => void;
  /** Pages shown on each side of the current page. Default `1`. */
  siblingCount?: number;
  /** Pages always shown at the start and end. Default `1`. */
  boundaryCount?: number;
  /** Show "first" and "last" buttons. */
  showFirstLast?: boolean;
  variant?: 'text' | 'outlined' | 'tonal';
  size?: 'sm' | 'md' | 'lg';
  shape?: 'round' | 'square';
  disabled?: boolean;
}

/** Page navigation with ellipsis collapsing. */
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { count, page, defaultPage = 1, onChange, siblingCount, boundaryCount, showFirstLast, variant = 'text', size = 'md', shape = 'round', disabled, className, ...rest },
  ref,
) {
  const [current, setCurrent] = useControllableState<number>({ value: page, defaultValue: defaultPage, onChange });
  const items = usePagination({ count, page: current, siblingCount, boundaryCount, showFirstLast });
  const go = (p: number) => !disabled && p >= 1 && p <= count && setCurrent(p);
  return (
    <nav ref={ref} aria-label="Pagination" className={cx('tk-pagination', `tk-pagination--${variant}`, `tk-pagination--${size}`, shape === 'square' && 'tk-pagination--square', className)} {...rest}>
      <ul className="tk-pagination__list">
        {items.map((item, i) => {
          if (item === 'start-ellipsis' || item === 'end-ellipsis') return <li key={item} className="tk-pagination__ellipsis" aria-hidden="true">…</li>;
          const nav = typeof item === 'string';
          const target = item === 'prev' ? current - 1 : item === 'next' ? current + 1 : item === 'first' ? 1 : item === 'last' ? count : (item as number);
          const isDisabled = disabled || (nav && (item === 'prev' || item === 'first' ? current <= 1 : current >= count));
          const selected = !nav && item === current;
          const label = item === 'prev' ? 'Previous page' : item === 'next' ? 'Next page' : item === 'first' ? 'First page' : item === 'last' ? 'Last page' : `Page ${item}`;
          const icon = item === 'prev' ? 'chevron-left' : item === 'next' ? 'chevron-right' : item === 'first' ? 'first-page' : 'last-page';
          return (
            <li key={`${item}-${i}`}>
              <button type="button" className={cx('tk-pagination__item', selected && 'tk-pagination__item--selected')} aria-label={label} aria-current={selected ? 'page' : undefined} disabled={isDisabled} onClick={() => go(target)}>
                {nav ? <Icon name={icon} size={20} /> : item}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
});
