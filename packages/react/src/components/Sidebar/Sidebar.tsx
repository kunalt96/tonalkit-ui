import { forwardRef, useEffect, useRef, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { usePresence } from '../../hooks/usePresence';
import { useScrollLock } from '../../hooks/useScrollLock';
import { cx } from '../../utils/cx';
import { Portal } from '../../utils/Portal';
import { mergeRefs } from '../../utils/refs';
import { Badge } from '../Badge/Badge';
import { Collapse } from '../Collapse/Collapse';
import { Icon } from '../Icon/Icon';
import { Tooltip } from '../Tooltip/Tooltip';

export interface SidebarItem {
  /** Unique id, reported through `onSelect`. */
  id: string;
  label?: ReactNode;
  icon?: ReactNode;
  /** Renders a link. */
  href?: string;
  /** Count shown at the end (or as a dot on the icon when collapsed). */
  badge?: number | string;
  disabled?: boolean;
  /** Nested items (one or more levels). */
  children?: SidebarItem[];
  /** Renders a section heading instead of an item. */
  heading?: boolean;
  /** Renders a divider instead of an item. */
  divider?: boolean;
}

export interface SidebarProps extends Omit<HTMLAttributes<HTMLElement>, 'onSelect'> {
  items: SidebarItem[];
  /** Id of the active item. */
  activeId?: string;
  onSelect?: (id: string, item: SidebarItem, event: MouseEvent<HTMLElement>) => void;
  /** Collapsed to icons only (controlled). */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Show a built-in collapse toggle in the header. */
  collapsible?: boolean;
  /** Top area, e.g. a logo. */
  header?: ReactNode;
  /** Bottom area, e.g. a user card. */
  footer?: ReactNode;
  /** `permanent` is part of the layout; `temporary` is an overlay drawer. Default `permanent`. */
  variant?: 'permanent' | 'temporary';
  /** Temporary variant: whether the drawer is open. */
  open?: boolean;
  /** Temporary variant: called on scrim click or Escape. */
  onClose?: () => void;
  /** Width in px when expanded. Default `280`. */
  width?: number;
  /** Compact items (40px instead of 56px), useful for long navigation lists. */
  dense?: boolean;
  /** Accessible name for the navigation landmark. Default "Main navigation". */
  'aria-label'?: string;
}

function containsActive(item: SidebarItem, id?: string): boolean {
  return !!id && !!item.children?.some((c) => c.id === id || containsActive(c, id));
}

function Node({ item, depth, activeId, collapsed, onSelect }: { item: SidebarItem; depth: number; activeId?: string; collapsed: boolean; onSelect: SidebarProps['onSelect'] }) {
  const hasChildren = !!item.children?.length;
  const [expanded, setExpanded] = useState(() => containsActive(item, activeId));
  useEffect(() => { if (containsActive(item, activeId)) setExpanded(true); }, [activeId, item]);

  if (item.divider) return <li role="separator" className="tk-sidebar__divider" />;
  if (item.heading) return collapsed ? null : <li className="tk-sidebar__heading">{item.label}</li>;

  const active = item.id === activeId;
  const Tag = item.href && !hasChildren ? 'a' : 'button';
  const handle = (e: MouseEvent<HTMLElement>) => {
    if (item.disabled) return;
    if (hasChildren && !collapsed) setExpanded((v) => !v);
    onSelect?.(item.id, item, e);
  };
  const iconNode = item.icon ? (
    <span className="tk-sidebar__icon">
      {collapsed && item.badge !== undefined ? <Badge dot overlap="circular" color="error">{item.icon}</Badge> : item.icon}
    </span>
  ) : null;
  const content = (
    <Tag
      className={cx('tk-sidebar__item', active && 'tk-sidebar__item--active', item.disabled && 'tk-sidebar__item--disabled')}
      {...(Tag === 'a' ? { href: item.href } : { type: 'button' as const })}
      aria-current={active ? 'page' : undefined}
      aria-expanded={hasChildren ? expanded : undefined}
      aria-disabled={item.disabled || undefined}
      disabled={Tag === 'button' ? item.disabled : undefined}
      style={depth > 0 && !collapsed ? { paddingInlineStart: 16 + depth * 16 } : undefined}
      onClick={handle as never}
    >
      {iconNode}
      {!collapsed ? <span className="tk-sidebar__label">{item.label}</span> : <span className="tk-visually-hidden">{item.label}</span>}
      {!collapsed && item.badge !== undefined ? <span className="tk-sidebar__badge">{item.badge}</span> : null}
      {!collapsed && hasChildren ? <Icon name="expand-more" size={20} className={cx('tk-sidebar__chevron', expanded && 'tk-sidebar__chevron--open')} /> : null}
    </Tag>
  );
  return (
    <li className="tk-sidebar__node">
      {collapsed ? <Tooltip content={item.label} placement="right" delay={150}>{content}</Tooltip> : content}
      {hasChildren && !collapsed ? (
        <Collapse open={expanded}>
          <ul className="tk-sidebar__list">
            {item.children!.map((c) => <Node key={c.id} item={c} depth={depth + 1} activeId={activeId} collapsed={false} onSelect={onSelect} />)}
          </ul>
        </Collapse>
      ) : null}
    </li>
  );
}

/** Vertical navigation: permanent, collapsible to icons, or a modal drawer. Supports nested items. */
export const Sidebar = forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  { items, activeId, onSelect, collapsed, defaultCollapsed = false, onCollapsedChange, collapsible, header, footer, variant = 'permanent', open = false, onClose, width = 280, dense, className, style, 'aria-label': ariaLabel = 'Main navigation', ...rest },
  ref,
) {
  const [isCollapsed, setCollapsed] = useControllableState<boolean>({ value: collapsed, defaultValue: defaultCollapsed, onChange: onCollapsedChange });
  const temporary = variant === 'temporary';
  const { mounted, visible } = usePresence(temporary && open, 250);
  const panelRef = useRef<HTMLElement | null>(null);
  useFocusTrap(panelRef, temporary && open && mounted);
  useScrollLock(temporary && open);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!temporary || !open) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onCloseRef.current?.(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [temporary, open]);

  const rail = !temporary && isCollapsed;
  const body = (
    <>
      {header || collapsible ? (
        <div className="tk-sidebar__header">
          {collapsible && !temporary ? (
            <button type="button" className="tk-sidebar__toggle" aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!isCollapsed} onClick={() => setCollapsed(!isCollapsed)}>
              <Icon name="menu" />
            </button>
          ) : null}
          {!rail && header ? <div className="tk-sidebar__brand">{header}</div> : null}
        </div>
      ) : null}
      <nav className="tk-sidebar__nav" aria-label={ariaLabel}>
        <ul className="tk-sidebar__list">
          {items.map((item) => (
            <Node
              key={item.id}
              item={item}
              depth={0}
              activeId={activeId}
              collapsed={rail}
              onSelect={(id, it, e) => { onSelect?.(id, it, e); if (temporary && !it.children?.length) onClose?.(); }}
            />
          ))}
        </ul>
      </nav>
      {footer && !rail ? <div className="tk-sidebar__footer">{footer}</div> : null}
    </>
  );

  if (!temporary) {
    return (
      <aside ref={ref} className={cx('tk-sidebar', rail && 'tk-sidebar--rail', dense && 'tk-sidebar--dense', className)} style={{ width: rail ? 80 : width, ...style }} {...rest}>
        {body}
      </aside>
    );
  }
  if (!mounted) return null;
  return (
    <Portal>
      <div className={cx('tk-drawer', visible && 'tk-drawer--open')}>
        <div className="tk-drawer__scrim" onClick={onClose} aria-hidden="true" />
        <aside
          ref={mergeRefs(ref, panelRef as never)}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          tabIndex={-1}
          className={cx('tk-sidebar', 'tk-sidebar--temporary', dense && 'tk-sidebar--dense', className)}
          style={{ width, ...style }}
          {...rest}
        >
          {body}
        </aside>
      </div>
    </Portal>
  );
});
