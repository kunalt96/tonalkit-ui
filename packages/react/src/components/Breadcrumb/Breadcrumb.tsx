import { forwardRef, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon/Icon';

export interface BreadcrumbItem {
  label: ReactNode;
  /** Link target. The last item is rendered as the current page. */
  href?: string;
  icon?: ReactNode;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

export interface BreadcrumbProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  items: BreadcrumbItem[];
  /** Separator between items. Default is a chevron icon. */
  separator?: ReactNode;
  /** Collapse middle items into "…" when there are more than this many. */
  maxItems?: number;
  /** Items kept before the "…". Default `1`. */
  itemsBeforeCollapse?: number;
  /** Items kept after the "…". Default `2`. */
  itemsAfterCollapse?: number;
}

/** Shows the user's location within a hierarchy. */
export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { items, separator, maxItems, itemsBeforeCollapse = 1, itemsAfterCollapse = 2, className, ...rest },
  ref,
) {
  const [expanded, setExpanded] = useState(false);
  const collapse = !expanded && maxItems !== undefined && items.length > maxItems;
  const visible: Array<BreadcrumbItem | 'ellipsis'> = collapse
    ? [...items.slice(0, itemsBeforeCollapse), 'ellipsis', ...items.slice(items.length - itemsAfterCollapse)]
    : items;
  const sep = separator ?? <Icon name="chevron-right" size={18} />;
  return (
    <nav ref={ref} aria-label="Breadcrumb" className={cx('tk-breadcrumb', className)} {...rest}>
      <ol className="tk-breadcrumb__list">
        {visible.map((item, i) => {
          const last = i === visible.length - 1;
          return (
            <li key={item === 'ellipsis' ? 'ellipsis' : i} className="tk-breadcrumb__item">
              {item === 'ellipsis' ? (
                <button type="button" className="tk-breadcrumb__ellipsis" aria-label="Show hidden pages" onClick={() => setExpanded(true)}>…</button>
              ) : last ? (
                <span className="tk-breadcrumb__current" aria-current="page">{item.icon}{item.label}</span>
              ) : item.href || item.onClick ? (
                <a className="tk-breadcrumb__link" href={item.href} onClick={item.onClick}>{item.icon}{item.label}</a>
              ) : (
                <span className="tk-breadcrumb__text">{item.icon}{item.label}</span>
              )}
              {!last ? <span className="tk-breadcrumb__sep" aria-hidden="true">{sep}</span> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
