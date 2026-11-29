import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { colorClass, type Severity } from '../../utils/colors';
import { cx } from '../../utils/cx';
import { Icon, type IconName } from '../Icon/Icon';

const defaultIcons: Record<Severity, IconName> = { info: 'info', success: 'check-circle', warning: 'warning', error: 'error' };

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Meaning of the message. Default `info`. */
  severity?: Severity;
  variant?: 'tonal' | 'filled' | 'outlined';
  /** Bold heading above the message. */
  title?: ReactNode;
  /** Custom icon, or `false` to hide it. */
  icon?: ReactNode | false;
  /** Shows a close button when provided. */
  onClose?: () => void;
  /** Element on the right, such as a Button. */
  action?: ReactNode;
}

/** Inline message that communicates status. */
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { severity = 'info', variant = 'tonal', title, icon, onClose, action, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} role="alert" className={cx('tk-alert', `tk-alert--${variant}`, colorClass(severity), className)} {...rest}>
      {icon !== false ? <span className="tk-alert__icon">{icon ?? <Icon name={defaultIcons[severity]} />}</span> : null}
      <div className="tk-alert__body">
        {title ? <div className="tk-alert__title">{title}</div> : null}
        {children ? <div className="tk-alert__message">{children}</div> : null}
      </div>
      {action ? <div className="tk-alert__action">{action}</div> : null}
      {onClose ? (
        <button type="button" className="tk-alert__close" aria-label="Close" onClick={onClose}>
          <Icon name="close" size={20} />
        </button>
      ) : null}
    </div>
  );
});
