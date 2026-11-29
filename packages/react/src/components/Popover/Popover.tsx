import { cloneElement, forwardRef, isValidElement, useCallback, useEffect, useId, useRef, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useFloating, type Placement } from '../../hooks/useFloating';
import { useOutsideClick } from '../../hooks/useOutsideClick';
import { cx } from '../../utils/cx';
import { Portal } from '../../utils/Portal';

export interface PopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, 'content' | 'onChange'> {
  /** Content shown in the popover. */
  content: ReactNode;
  /** Open state (controlled). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  /** Distance from the trigger in px. Default `8`. */
  offset?: number;
  /** `click` toggles on press, `hover` opens on pointer hover. Default `click`. */
  trigger?: 'click' | 'hover';
  /** Close when clicking outside. Default `true`. */
  closeOnOutsideClick?: boolean;
  /** Close with Escape. Default `true`. */
  closeOnEsc?: boolean;
  /** The element that opens the popover. */
  children: ReactNode;
  /** Class for the anchor wrapper. */
  anchorClassName?: string;
}

/** Floating panel anchored to a trigger. Can hold any content, including forms and menus. */
export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover(
  { content, open, defaultOpen = false, onOpenChange, placement = 'bottom-start', offset = 8, trigger = 'click', closeOnOutsideClick = true, closeOnEsc = true, children, className, anchorClassName, ...rest },
  ref,
) {
  const id = useId();
  const [isOpen, setOpen] = useControllableState<boolean>({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const anchorRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { floatingRef, style } = useFloating({ open: isOpen, anchorRef, placement, offset });

  const close = useCallback(() => { setOpen(false); }, [setOpen]);
  useOutsideClick([anchorRef, panelRef], close, isOpen && closeOnOutsideClick);
  useEffect(() => {
    if (!isOpen || !closeOnEsc) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { close(); anchorRef.current?.querySelector<HTMLElement>('button,a,[tabindex]')?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, closeOnEsc, close]);
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  const enter = () => { clearTimeout(hoverTimer.current); setOpen(true); };
  const leave = () => { hoverTimer.current = setTimeout(close, 150); };

  const child = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, { 'aria-haspopup': 'dialog', 'aria-expanded': isOpen, 'aria-controls': isOpen ? id : undefined })
    : children;
  return (
    <>
      <span
        ref={anchorRef}
        className={cx('tk-popover-anchor', anchorClassName)}
        onClick={trigger === 'click' ? () => setOpen(!isOpen) : undefined}
        onMouseEnter={trigger === 'hover' ? enter : undefined}
        onMouseLeave={trigger === 'hover' ? leave : undefined}
      >
        {child}
      </span>
      {isOpen ? (
        <Portal>
          <div
            ref={(n) => { panelRef.current = n; floatingRef.current = n; if (typeof ref === 'function') ref(n); else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = n; }}
            id={id}
            role="dialog"
            style={style}
            className={cx('tk-popover', className)}
            onMouseEnter={trigger === 'hover' ? enter : undefined}
            onMouseLeave={trigger === 'hover' ? leave : undefined}
            {...rest}
          >
            {content}
          </div>
        </Portal>
      ) : null}
    </>
  );
});
