import { createContext, forwardRef, useContext, useId, useState, type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect';
import { cx } from '../../utils/cx';
import { Badge } from '../Badge/Badge';
import { mergeRefs } from '../../utils/refs';
import { useRef } from 'react';

interface TabsCtx { value: string | undefined; setValue: (v: string) => void; baseId: string; variant: 'primary' | 'secondary'; fullWidth?: boolean }
const Ctx = createContext<TabsCtx | null>(null);
const useTabs = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('Tab components must be used inside <Tabs>');
  return c;
};

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Selected tab value (controlled). */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** `primary` has icons above/with labels and a short indicator; `secondary` has a full-width underline. */
  variant?: 'primary' | 'secondary';
  /** Tabs share the available width equally. */
  fullWidth?: boolean;
}

/** Organises content into tabbed views. Compose with `TabList`, `Tab` and `TabPanel`. */
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { value, defaultValue, onChange, variant = 'primary', fullWidth, className, children, ...rest },
  ref,
) {
  const baseId = useId();
  const [current, setCurrent] = useControllableState<string | undefined>({ value, defaultValue, onChange: (v) => v !== undefined && onChange?.(v) });
  return (
    <Ctx.Provider value={{ value: current, setValue: (v) => setCurrent(v), baseId, variant, fullWidth }}>
      <div ref={ref} className={cx('tk-tabs', className)} {...rest}>{children}</div>
    </Ctx.Provider>
  );
});

export const TabList = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function TabList({ className, children, onKeyDown, ...rest }, ref) {
  const { value, variant, fullWidth } = useTabs();
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);

  useIsomorphicLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const active = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      if (!active) return setIndicator(null);
      const label = variant === 'primary' ? active.querySelector<HTMLElement>('.tk-tab__content') : null;
      const target = label ?? active;
      const lr = list.getBoundingClientRect();
      const tr = target.getBoundingClientRect();
      setIndicator({ left: tr.left - lr.left + list.scrollLeft, width: tr.width });
      active.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined;
    ro?.observe(list);
    return () => ro?.disconnect();
  }, [value, variant, children]);

  const handleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    const tabs = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])') ?? []);
    const i = tabs.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    const rtl = getComputedStyle(listRef.current!).direction === 'rtl';
    let next = -1;
    if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next = (i + 1) % tabs.length;
    else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) next = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    if (next >= 0) { e.preventDefault(); tabs[next]!.focus(); tabs[next]!.click(); }
  };

  return (
    <div ref={mergeRefs(ref, listRef)} role="tablist" className={cx('tk-tablist', `tk-tablist--${variant}`, fullWidth && 'tk-tablist--full', className)} onKeyDown={handleKey} {...rest}>
      {children}
      {indicator ? <span className="tk-tablist__indicator" style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width }} /> : null}
    </div>
  );
});

export interface TabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  /** Value that links the tab to its `TabPanel`. */
  value: string;
  /** Icon shown with the label. */
  icon?: ReactNode;
  /** Badge count / dot next to the label. */
  badge?: number | boolean;
}

export const Tab = forwardRef<HTMLButtonElement, TabProps>(function Tab({ value, icon, badge, className, children, onClick, ...rest }, ref) {
  const ctx = useTabs();
  const selected = ctx.value === value;
  return (
    <button
      ref={ref}
      type="button"
      role="tab"
      id={`${ctx.baseId}-tab-${value}`}
      aria-selected={selected}
      aria-controls={`${ctx.baseId}-panel-${value}`}
      tabIndex={selected ? 0 : -1}
      className={cx('tk-tab', selected && 'tk-tab--selected', icon && children && 'tk-tab--icon-label', className)}
      onClick={(e) => { onClick?.(e); if (!e.defaultPrevented) ctx.setValue(value); }}
      {...rest}
    >
      <span className="tk-tab__content">
        {icon ? <span className="tk-tab__icon">{icon}</span> : null}
        {children ? <span className="tk-tab__label">{children}</span> : null}
        {badge !== undefined && badge !== false ? <Badge className="tk-tab__badge" dot={badge === true} count={typeof badge === 'number' ? badge : undefined} /> : null}
      </span>
    </button>
  );
});

export interface TabPanelProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  /** Keep the panel in the DOM (hidden) when inactive. Default `false`. */
  keepMounted?: boolean;
}

export const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(function TabPanel({ value, keepMounted, className, children, ...rest }, ref) {
  const ctx = useTabs();
  const active = ctx.value === value;
  return (
    <div ref={ref} role="tabpanel" id={`${ctx.baseId}-panel-${value}`} aria-labelledby={`${ctx.baseId}-tab-${value}`} hidden={!active} tabIndex={0} className={cx('tk-tabpanel', className)} {...rest}>
      {active || keepMounted ? children : null}
    </div>
  );
});
