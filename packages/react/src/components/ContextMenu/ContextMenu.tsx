import { forwardRef, useCallback, useEffect, useRef, useState, type ElementType, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { useFloating } from '../../hooks/useFloating';
import { useOutsideClick } from '../../hooks/useOutsideClick';
import { cx } from '../../utils/cx';
import { Portal } from '../../utils/Portal';

export interface ContextMenuItem {
  /** Visible text. Ignored for `divider` items. */
  label?: ReactNode;
  icon?: ReactNode;
  /** Keyboard shortcut hint shown on the right, e.g. "⌘C". */
  shortcut?: string;
  onSelect?: () => void;
  disabled?: boolean;
  /** Style as destructive (error colour). */
  danger?: boolean;
  /** Render a separator line instead of an item. */
  divider?: boolean;
  /** Render a non-interactive group heading. */
  heading?: boolean;
  /** Stable key (optional). */
  id?: string;
}

export interface ContextMenuProps extends Omit<HTMLAttributes<HTMLElement>, 'onContextMenu'> {
  items: ContextMenuItem[];
  /**
   * How the menu is opened. `double-right-click` needs two right-clicks in quick succession
   * (the browser's own menu is suppressed); `right-click` opens on the first. Default `double-right-click`.
   */
  trigger?: 'double-right-click' | 'right-click';
  /** Max time between the two right-clicks, in ms. Default `500`. */
  doubleClickDelay?: number;
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element to render. Default `div`. */
  as?: ElementType;
  children?: ReactNode;
}

/** Custom menu opened by a (double) right-click or the keyboard's menu key on the wrapped area. */
export const ContextMenu = forwardRef<HTMLElement, ContextMenuProps>(function ContextMenu(
  { items, trigger = 'double-right-click', doubleClickDelay = 500, disabled, onOpenChange, as: Tag = 'div', className, children, onKeyDown, ...rest },
  ref,
) {
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const open = point !== null;
  const last = useRef<{ t: number; x: number; y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const wrapRef = useRef<HTMLElement | null>(null);
  const { floatingRef, style } = useFloating({ open, point, placement: 'bottom-start', offset: 2 });

  const setOpen = useCallback((p: { x: number; y: number } | null) => {
    setPoint(p);
    onOpenChange?.(p !== null);
  }, [onOpenChange]);
  const close = useCallback(() => { setOpen(null); wrapRef.current?.focus?.({ preventScroll: true }); }, [setOpen]);

  const onContextMenu = (e: MouseEvent<HTMLElement>) => {
    if (disabled) return;
    e.preventDefault();
    const now = Date.now();
    const prev = last.current;
    const near = prev && Math.hypot(prev.x - e.clientX, prev.y - e.clientY) < 24;
    if (trigger === 'right-click' || (prev && near && now - prev.t <= doubleClickDelay)) {
      last.current = null;
      setOpen({ x: e.clientX, y: e.clientY });
    } else {
      last.current = { t: now, x: e.clientX, y: e.clientY };
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(e);
    if (disabled || e.defaultPrevented) return;
    if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
      e.preventDefault();
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setOpen({ x: r.left + Math.min(24, r.width / 2), y: r.top + Math.min(24, r.height / 2) });
    }
  };

  useOutsideClick([menuRef], () => setOpen(null), open);
  useEffect(() => {
    if (!open) return;
    const onScroll = () => setOpen(null);
    window.addEventListener('resize', onScroll);
    window.addEventListener('blur', onScroll);
    return () => { window.removeEventListener('resize', onScroll); window.removeEventListener('blur', onScroll); };
  }, [open, setOpen]);
  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')?.focus();
  }, [open]);

  const enabledItems = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []);
  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const els = enabledItems();
    const i = els.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); els[(i + 1) % els.length]?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); els[(i - 1 + els.length) % els.length]?.focus(); }
    else if (e.key === 'Home') { e.preventDefault(); els[0]?.focus(); }
    else if (e.key === 'End') { e.preventDefault(); els[els.length - 1]?.focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (e.key === 'Tab') { e.preventDefault(); close(); }
  };
  const select = (item: ContextMenuItem) => {
    if (item.disabled) return;
    setOpen(null);
    wrapRef.current?.focus?.({ preventScroll: true });
    item.onSelect?.();
  };

  return (
    <>
      <Tag
        ref={(n: HTMLElement | null) => { wrapRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = n; }}
        className={cx('tk-contextmenu-area', className)}
        onContextMenu={onContextMenu}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {children}
      </Tag>
      {open ? (
        <Portal>
          <div
            ref={(n) => { menuRef.current = n; floatingRef.current = n; }}
            role="menu"
            aria-orientation="vertical"
            style={style}
            className="tk-menu"
            onKeyDown={onMenuKey}
            onContextMenu={(e) => e.preventDefault()}
          >
            {items.map((item, i) => {
              if (item.divider) return <div key={item.id ?? `d${i}`} role="separator" className="tk-menu__divider" />;
              if (item.heading) return <div key={item.id ?? `h${i}`} className="tk-menu__heading" role="presentation">{item.label}</div>;
              return (
                <div
                  key={item.id ?? i}
                  role="menuitem"
                  tabIndex={-1}
                  aria-disabled={item.disabled || undefined}
                  className={cx('tk-menu__item', item.danger && 'tk-menu__item--danger', item.disabled && 'tk-menu__item--disabled')}
                  onClick={() => select(item)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(item); } }}
                  onMouseMove={(e) => { if (!item.disabled && document.activeElement !== e.currentTarget) e.currentTarget.focus({ preventScroll: true }); }}
                >
                  <span className="tk-menu__icon">{item.icon}</span>
                  <span className="tk-menu__label">{item.label}</span>
                  {item.shortcut ? <span className="tk-menu__shortcut">{item.shortcut}</span> : null}
                </div>
              );
            })}
          </div>
        </Portal>
      ) : null}
    </>
  );
});
