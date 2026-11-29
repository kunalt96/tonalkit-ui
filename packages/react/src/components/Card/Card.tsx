import { forwardRef, type ElementType, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Surface style. Default `elevated`. */
  variant?: 'elevated' | 'filled' | 'outlined';
  /** Adds hover / focus / pressed state layers and a pointer cursor. Use with `onClick` or `as="a"`. */
  interactive?: boolean;
  /** Layout direction of the card's direct sections. */
  orientation?: 'vertical' | 'horizontal';
  as?: ElementType;
  href?: string;
}

/** Container that groups related content and actions. */
export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { variant = 'elevated', interactive, orientation = 'vertical', as: Tag = 'div', className, onClick, ...rest },
  ref,
) {
  const clickable = interactive ?? !!onClick;
  return (
    <Tag
      ref={ref}
      className={cx('tk-card', `tk-card--${variant}`, orientation === 'horizontal' && 'tk-card--horizontal', clickable && 'tk-card--interactive', className)}
      onClick={onClick}
      tabIndex={clickable && Tag === 'div' ? 0 : undefined}
      role={clickable && Tag === 'div' ? 'button' : undefined}
      onKeyDown={
        clickable && Tag === 'div' && onClick
          ? (e: KeyboardEvent<HTMLElement>) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                (e.currentTarget as HTMLElement).click();
              }
            }
          : undefined
      }
      {...rest}
    />
  );
});

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Leading element, usually an Avatar. */
  avatar?: ReactNode;
  /** Trailing element, usually an icon button. */
  action?: ReactNode;
}

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(function CardHeader(
  { title, subtitle, avatar, action, className, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx('tk-card__header', className)} {...rest}>
      {avatar ? <div className="tk-card__avatar">{avatar}</div> : null}
      <div className="tk-card__heading">
        <div className="tk-card__title">{title}</div>
        {subtitle ? <div className="tk-card__subtitle">{subtitle}</div> : null}
      </div>
      {action ? <div className="tk-card__action">{action}</div> : null}
    </div>
  );
});

export interface CardMediaProps extends HTMLAttributes<HTMLDivElement> {
  /** Image URL (rendered as a cover image). */
  src?: string;
  alt?: string;
  /** Height in px or CSS length. Default `180`. */
  height?: number | string;
}

export const CardMedia = forwardRef<HTMLDivElement, CardMediaProps>(function CardMedia(
  { src, alt = '', height = 180, className, style, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={cx('tk-card__media', className)} style={{ height, ...style }} {...rest}>
      {src ? <img src={src} alt={alt} /> : null}
      {children}
    </div>
  );
});

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function CardContent({ className, ...rest }, ref) {
  return <div ref={ref} className={cx('tk-card__content', className)} {...rest} />;
});

export const CardActions = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement> & { align?: 'start' | 'end' | 'between' }>(function CardActions(
  { align = 'start', className, ...rest },
  ref,
) {
  return <div ref={ref} className={cx('tk-card__actions', `tk-card__actions--${align}`, className)} {...rest} />;
});
