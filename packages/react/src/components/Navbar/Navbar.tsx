import { forwardRef, useEffect, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon/Icon';

export interface NavbarLink {
  label: ReactNode;
  href?: string;
  /** Highlights the link as the current page. */
  active?: boolean;
  icon?: ReactNode;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  disabled?: boolean;
}

export interface NavbarProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Logo or product name shown on the left. */
  brand?: ReactNode;
  /** Optional page title in the centre-left area (used instead of links on small screens). */
  title?: ReactNode;
  /** Primary links; shown inline from the `md` breakpoint up. */
  links?: NavbarLink[];
  /** Elements on the right: icon buttons, avatar, search… */
  actions?: ReactNode;
  /** Shows a menu button on small screens. Typically opens a `Sidebar` drawer. */
  onMenuClick?: () => void;
  /** CSS position. Default `static`. */
  position?: 'static' | 'sticky' | 'fixed';
  /** Surface treatment. Default `surface`. */
  variant?: 'surface' | 'primary' | 'transparent';
  /** Raise the bar with a shadow once the page is scrolled. */
  elevateOnScroll?: boolean;
  /** Always draw a bottom border. */
  bordered?: boolean;
}

/** Top app bar with brand, navigation links and actions. */
export const Navbar = forwardRef<HTMLElement, NavbarProps>(function Navbar(
  { brand, title, links, actions, onMenuClick, position = 'static', variant = 'surface', elevateOnScroll, bordered, className, ...rest },
  ref,
) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!elevateOnScroll) return;
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [elevateOnScroll]);
  return (
    <header
      ref={ref}
      className={cx('tk-navbar', `tk-navbar--${variant}`, `tk-navbar--${position}`, (scrolled || bordered) && 'tk-navbar--raised', scrolled && 'tk-navbar--scrolled', className)}
      {...rest}
    >
      <div className="tk-navbar__inner">
        {onMenuClick ? (
          <button type="button" className="tk-navbar__menu" aria-label="Open menu" onClick={onMenuClick}><Icon name="menu" /></button>
        ) : null}
        {brand ? <div className="tk-navbar__brand">{brand}</div> : null}
        {title ? <div className="tk-navbar__title">{title}</div> : null}
        {links?.length ? (
          <nav className="tk-navbar__links" aria-label="Primary">
            {links.map((l, i) => (
              <a
                key={i}
                className={cx('tk-navbar__link', l.active && 'tk-navbar__link--active', l.disabled && 'tk-navbar__link--disabled')}
                href={l.href}
                aria-current={l.active ? 'page' : undefined}
                aria-disabled={l.disabled || undefined}
                onClick={l.disabled ? (e) => e.preventDefault() : l.onClick}
              >
                {l.icon}{l.label}
              </a>
            ))}
          </nav>
        ) : null}
        <div className="tk-navbar__spacer" />
        {actions ? <div className="tk-navbar__actions">{actions}</div> : null}
      </div>
    </header>
  );
});
