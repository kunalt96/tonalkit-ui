import { forwardRef, useId, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Modal, type ModalProps } from '../Modal/Modal';

export interface DialogProps extends Omit<ModalProps, 'title' | 'role'> {
  /** Dialog headline. */
  title?: ReactNode;
  /** Supporting text below the title. */
  description?: ReactNode;
  /** Hero icon above the title (centers the header). */
  icon?: ReactNode;
  /** Action buttons, usually right-aligned `Button`s. */
  actions?: ReactNode;
  /** `alert` dialogs interrupt the user and don't close on backdrop click. */
  variant?: 'basic' | 'alert';
}

/** Material dialog: icon, title, description, body and actions. Built on `Modal`. */
export const Dialog = forwardRef<HTMLDivElement, DialogProps>(function Dialog(
  { title, description, icon, actions, variant = 'basic', size = 'sm', closeOnBackdrop, className, children, ...rest },
  ref,
) {
  const titleId = useId();
  const descId = useId();
  return (
    <Modal
      ref={ref}
      size={size}
      role={variant === 'alert' ? 'alertdialog' : 'dialog'}
      closeOnBackdrop={closeOnBackdrop ?? variant !== 'alert'}
      aria-labelledby={title ? titleId : undefined}
      aria-describedby={description ? descId : undefined}
      className={cx('tk-dialog', icon && 'tk-dialog--icon', className)}
      {...rest}
    >
      {icon || title || description ? (
        <div className="tk-dialog__header">
          {icon ? <div className="tk-dialog__icon">{icon}</div> : null}
          {title ? <h2 id={titleId} className="tk-dialog__title">{title}</h2> : null}
          {description ? <p id={descId} className="tk-dialog__desc">{description}</p> : null}
        </div>
      ) : null}
      {children ? <div className="tk-dialog__body">{children}</div> : null}
      {actions ? <div className="tk-dialog__actions">{actions}</div> : null}
    </Modal>
  );
});
