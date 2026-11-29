import { forwardRef, useEffect, useRef, type HTMLAttributes, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { usePresence } from '../../hooks/usePresence';
import { useScrollLock } from '../../hooks/useScrollLock';
import { cx } from '../../utils/cx';
import { mergeRefs } from '../../utils/refs';
import { Portal } from '../../utils/Portal';

export interface ModalProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Whether the modal is shown. */
  open: boolean;
  /** Called when the user asks to close (Escape, backdrop click). */
  onClose?: () => void;
  /** Panel width. `fullscreen` fills the viewport. Default `md`. */
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'fullscreen';
  /** Close when the backdrop is clicked. Default `true`. */
  closeOnBackdrop?: boolean;
  /** Close when Escape is pressed. Default `true`. */
  closeOnEsc?: boolean;
  /** Use `alertdialog` for urgent confirmations. */
  role?: 'dialog' | 'alertdialog';
  /** Class for the dimmed backdrop. */
  backdropClassName?: string;
  children?: ReactNode;
}

/** Overlay panel that blocks the page. Traps focus, locks scroll and restores focus on close. */
export const Modal = forwardRef<HTMLDivElement, ModalProps>(function Modal(
  { open, onClose, size = 'md', closeOnBackdrop = true, closeOnEsc = true, role = 'dialog', className, backdropClassName, children, onKeyDown, ...rest },
  ref,
) {
  const { mounted, visible } = usePresence(open, 200);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open && mounted);
  useScrollLock(open);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    if (!open || !closeOnEsc) return;
    const handler = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      // only the top-most modal reacts
      const all = document.querySelectorAll('.tk-modal');
      if (all[all.length - 1] !== panelRef.current?.closest('.tk-modal')) return;
      e.preventDefault();
      onCloseRef.current?.();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, closeOnEsc]);

  if (!mounted) return null;
  const onBackdrop = (e: MouseEvent<HTMLDivElement>) => {
    if (closeOnBackdrop && e.target === e.currentTarget) onClose?.();
  };
  return (
    <Portal>
      <div className={cx('tk-modal', visible && 'tk-modal--open')}>
        <div className={cx('tk-modal__backdrop', backdropClassName)} aria-hidden="true" />
        <div className="tk-modal__wrap" onMouseDown={onBackdrop}>
          <div
            ref={mergeRefs(ref, panelRef)}
            role={role}
            aria-modal="true"
            tabIndex={-1}
            className={cx('tk-modal__panel', `tk-modal__panel--${size}`, className)}
            onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => onKeyDown?.(e)}
            {...rest}
          >
            {children}
          </div>
        </div>
      </div>
    </Portal>
  );
});
