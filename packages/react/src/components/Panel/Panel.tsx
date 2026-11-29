import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { Collapse } from '../Collapse/Collapse';
import { Icon } from '../Icon/Icon';

export interface PanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onToggle'> {
  /** Header title. */
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Icon before the title. */
  icon?: ReactNode;
  /** Elements on the right side of the header (buttons, badges…). */
  headerActions?: ReactNode;
  /** Footer content, e.g. action buttons. */
  footer?: ReactNode;
  /** Allow the user to collapse the body by clicking the header. */
  toggleable?: boolean;
  /** Collapsed state (controlled). */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onToggle?: (collapsed: boolean) => void;
  variant?: 'outlined' | 'filled' | 'elevated';
}

/** Grouped content area with a header, optional collapsing and a footer. */
export const Panel = forwardRef<HTMLDivElement, PanelProps>(function Panel(
  { title, subtitle, icon, headerActions, footer, toggleable, collapsed, defaultCollapsed = false, onToggle, variant = 'outlined', className, children, ...rest },
  ref,
) {
  const id = useId();
  const [isCollapsed, setCollapsed] = useControllableState<boolean>({ value: collapsed, defaultValue: defaultCollapsed, onChange: onToggle });
  const hasHeader = title || subtitle || icon || headerActions || toggleable;
  const open = !toggleable || !isCollapsed;
  const headerContent = (
    <>
      {icon ? <span className="tk-panel__icon">{icon}</span> : null}
      <span className="tk-panel__titles">
        {title ? <span className="tk-panel__title">{title}</span> : null}
        {subtitle ? <span className="tk-panel__subtitle">{subtitle}</span> : null}
      </span>
    </>
  );
  return (
    <div ref={ref} className={cx('tk-panel', `tk-panel--${variant}`, className)} {...rest}>
      {hasHeader ? (
        <div className="tk-panel__header">
          {toggleable ? (
            <button type="button" className="tk-panel__toggle" aria-expanded={open} aria-controls={id} onClick={() => setCollapsed(!isCollapsed)}>
              {headerContent}
              <Icon name="expand-more" className={cx('tk-panel__chevron', open && 'tk-panel__chevron--open')} />
            </button>
          ) : (
            <div className="tk-panel__toggle tk-panel__toggle--static">{headerContent}</div>
          )}
          {headerActions ? <div className="tk-panel__actions">{headerActions}</div> : null}
        </div>
      ) : null}
      <Collapse open={open} id={id}>
        <div className="tk-panel__body">{children}</div>
        {footer ? <div className="tk-panel__footer">{footer}</div> : null}
      </Collapse>
    </div>
  );
});
