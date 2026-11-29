import { Children, forwardRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon/Icon';

const palette = ['primary', 'secondary', 'tertiary', 'info', 'success', 'warning', 'error'] as const;

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  const first = parts[0]![0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1]![0] ?? '' : '';
  return (first + last).toUpperCase();
}
function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Image URL. Falls back to initials if it fails to load. */
  src?: string;
  alt?: string;
  /** Person or entity name; used for initials and a stable background colour. */
  name?: string;
  /** `sm` 32, `md` 40, `lg` 56, `xl` 96 or a number in px. Default `md`. */
  size?: 'sm' | 'md' | 'lg' | 'xl' | number;
  shape?: 'circle' | 'rounded';
  /** Small presence indicator. */
  status?: 'online' | 'offline' | 'busy' | 'away';
  /** Custom content (e.g. an Icon). Used when there is no image or name. */
  children?: ReactNode;
}

const dims = { sm: 32, md: 40, lg: 56, xl: 96 };

/** Image, initials or icon representing a user or entity. */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { src, alt, name, size = 'md', shape = 'circle', status, children, className, style, ...rest },
  ref,
) {
  const [failed, setFailed] = useState(false);
  const px = typeof size === 'number' ? size : dims[size];
  const tone = name ? palette[hash(name) % palette.length]! : 'secondary';
  const showImg = src && !failed;
  const content = showImg ? (
    <img className="tk-avatar__img" src={src} alt={alt ?? name ?? ''} onError={() => setFailed(true)} />
  ) : name ? (
    <span aria-label={name} role="img">{initialsOf(name)}</span>
  ) : children ?? <Icon name="person" size={px * 0.6} />;
  return (
    <span
      ref={ref}
      className={cx('tk-avatar', `tk-c-${tone}`, shape === 'rounded' && 'tk-avatar--rounded', className)}
      style={{ '--tk-avatar-size': `${px}px`, ...style } as CSSProperties}
      {...rest}
    >
      {content}
      {status ? <span className={cx('tk-avatar__status', `tk-avatar__status--${status}`)} role="img" aria-label={status} /> : null}
    </span>
  );
});

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Maximum avatars shown before a "+N" avatar. Default `4`. */
  max?: number;
  size?: AvatarProps['size'];
}

/** Overlapping stack of avatars with a "+N" overflow. */
export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  { max = 4, size = 'md', className, children, ...rest },
  ref,
) {
  const items = Children.toArray(children);
  const shown = items.slice(0, max);
  const extra = items.length - shown.length;
  return (
    <div ref={ref} role="group" className={cx('tk-avatar-group', className)} {...rest}>
      {shown}
      {extra > 0 ? <Avatar size={size} className="tk-avatar--more">{`+${extra}`}</Avatar> : null}
    </div>
  );
});
