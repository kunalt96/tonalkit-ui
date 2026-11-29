import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  orientation?: 'horizontal' | 'vertical';
  /** `inset` indents the start by 16px, `middle` indents both sides. */
  variant?: 'full' | 'inset' | 'middle';
  /** Text or element placed on the line. */
  children?: ReactNode;
  /** Where the label sits on the line. Default `center`. */
  align?: 'start' | 'center' | 'end';
}

/** Thin line that separates content. Optionally carries a label. */
export const Divider = forwardRef<HTMLElement, DividerProps>(function Divider(
  { orientation = 'horizontal', variant = 'full', align = 'center', className, children, ...rest },
  ref,
) {
  const cls = cx('tk-divider', `tk-divider--${orientation}`, variant !== 'full' && `tk-divider--${variant}`, children && 'tk-divider--labelled', children && `tk-divider--${align}`, className);
  if (children) {
    return (
      <div ref={ref as React.Ref<HTMLDivElement>} role="separator" aria-orientation={orientation} className={cls} {...(rest as HTMLAttributes<HTMLDivElement>)}>
        <span className="tk-divider__label">{children}</span>
      </div>
    );
  }
  return <hr ref={ref as React.Ref<HTMLHRElement>} aria-orientation={orientation} className={cls} {...(rest as HTMLAttributes<HTMLHRElement>)} />;
});
