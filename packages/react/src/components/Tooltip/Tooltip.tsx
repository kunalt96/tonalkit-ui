import { cloneElement, forwardRef, isValidElement, useCallback, useEffect, useId, useRef, useState, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { useFloating, type Placement } from '../../hooks/useFloating';
import { cx } from '../../utils/cx';
import { Portal } from '../../utils/Portal';

export interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'content' | 'title'> {
  /** Tooltip text or element. */
  content: ReactNode;
  /** Heading for the `rich` variant. */
  title?: ReactNode;
  /** `rich` tooltips can hold a title and actions. Default `plain`. */
  variant?: 'plain' | 'rich';
  /** Buttons / links for the `rich` variant. */
  actions?: ReactNode;
  placement?: Placement;
  /** Delay before showing, in ms. Default `300`. */
  delay?: number;
  disabled?: boolean;
  /** The element that triggers the tooltip. */
  children: ReactNode;
}

/** Short hint shown on hover or keyboard focus. */
export const Tooltip = forwardRef<HTMLSpanElement, TooltipProps>(function Tooltip(
  { content, title, variant = 'plain', actions, placement = 'top', delay = 300, disabled, children, className, ...rest },
  ref,
) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { floatingRef, style, placement: used } = useFloating({ open, anchorRef, placement, offset: 8 });

  const show = useCallback(() => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), delay); }, [delay]);
  const hide = useCallback(() => { clearTimeout(timer.current); setOpen(false); }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hide();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, hide]);

  const child = isValidElement(children) ? cloneElement(children as ReactElement<{ 'aria-describedby'?: string }>, { 'aria-describedby': open && !disabled ? id : undefined }) : children;
  return (
    <>
      <span
        ref={(n) => { anchorRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) (ref as React.MutableRefObject<HTMLSpanElement | null>).current = n; }}
        className={cx('tk-tooltip-anchor', className)}
        onMouseEnter={disabled ? undefined : show}
        onMouseLeave={variant === 'rich' ? () => { timer.current = setTimeout(hide, 120); } : hide}
        onFocus={disabled ? undefined : show}
        onBlur={hide}
        {...rest}
      >
        {child}
      </span>
      {open && !disabled ? (
        <Portal>
          <div
            ref={floatingRef}
            id={id}
            role="tooltip"
            style={style}
            className={cx('tk-tooltip', `tk-tooltip--${variant}`, `tk-tooltip--${used.split('-')[0]}`)}
            onMouseEnter={() => clearTimeout(timer.current)}
            onMouseLeave={hide}
          >
            {variant === 'rich' && title ? <div className="tk-tooltip__title">{title}</div> : null}
            <div className="tk-tooltip__content">{content}</div>
            {variant === 'rich' && actions ? <div className="tk-tooltip__actions">{actions}</div> : null}
          </div>
        </Portal>
      ) : null}
    </>
  );
});
