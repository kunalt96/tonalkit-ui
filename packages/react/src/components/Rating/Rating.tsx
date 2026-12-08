import {
  forwardRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { colorClass, type ColorRole } from '../../utils/colors';
import { cx } from '../../utils/cx';
import { Icon, type IconName } from '../Icon/Icon';

export type RatingIconPreset = 'star' | 'heart' | 'thumb';

export interface RatingIconState {
  /** 1-based index of the item. */
  index: number;
  /** Whether this item is fully filled. */
  filled: boolean;
  /** Whether this item is half-filled (`precision={0.5}`). */
  half: boolean;
  /** Whether the user is currently hovering this item. */
  active: boolean;
}

export interface RatingProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Current rating value (controlled). */
  value?: number;
  /** Initial rating value (uncontrolled). Default `0`. */
  defaultValue?: number;
  /** Called when the rating changes. */
  onChange?: (value: number) => void;
  /** Called when the hovered preview value changes (`null` when pointer leaves). */
  onHoverChange?: (value: number | null) => void;
  /** Maximum rating scale. Default `5`. */
  max?: number;
  /** Step precision (`1` for whole icons, `0.5` for half icons). Default `1`. */
  precision?: 1 | 0.5;
  /**
   * Built-in icon preset (`'star' | 'heart' | 'thumb'`), a custom ReactNode,
   * or a render function receiving `{ index, filled, half, active }`.
   * Default `'star'`.
   */
  icon?: RatingIconPreset | ReactNode | ((state: RatingIconState) => ReactNode);
  /** Optional custom icon for the unfilled state (defaults to `icon` in muted colour). */
  emptyIcon?: ReactNode;
  /** Icon size: `'sm' | 'md' | 'lg'` (20 / 28 / 36px) or any px number. Default `'md'`. */
  size?: 'sm' | 'md' | 'lg' | number;
  /** Colour role for filled icons. Default `'warning'`. */
  color?: ColorRole;
  /** Enable hover/select pop animations. Default `true`. */
  animated?: boolean;
  /** Clicking the active rating resets it to `0`. Default `false`. */
  clearable?: boolean;
  /** Display-only mode (no hover or click interaction). */
  readOnly?: boolean;
  /** Disable interaction. */
  disabled?: boolean;
  /** Optional per-step labels (1-indexed), used for `aria-label` and `title`. */
  labels?: string[];
  /** Show numeric value beside the icons (e.g. `4 / 5`). */
  showValue?: boolean;
  /** Form field name (renders a hidden `<input>`). */
  name?: string;
  /** Accessible name for the rating group. Default `'Rating'`. */
  'aria-label'?: string;
}

const PRESET_ICON_MAP: Record<RatingIconPreset, IconName> = {
  star: 'star',
  heart: 'favorite',
  thumb: 'thumb-up',
};

const SIZE_MAP: Record<'sm' | 'md' | 'lg', number> = {
  sm: 20,
  md: 28,
  lg: 36,
};

function isPreset(icon: RatingProps['icon']): icon is RatingIconPreset {
  return icon === 'star' || icon === 'heart' || icon === 'thumb';
}

function clamp(val: number, min: number, max: number) {
  return Math.min(Math.max(val, min), max);
}

/**
 * Interactive or read-only rating control with built-in icon presets (`star`, `heart`, `thumb`),
 * custom icon support, configurable scale/precision, and subtle animations.
 */
export const Rating = forwardRef<HTMLDivElement, RatingProps>(function Rating(
  {
    value,
    defaultValue = 0,
    onChange,
    onHoverChange,
    max = 5,
    precision = 1,
    icon = 'star',
    emptyIcon,
    size = 'md',
    color = 'warning',
    animated = true,
    clearable = false,
    readOnly = false,
    disabled = false,
    labels,
    showValue = false,
    name,
    className,
    style,
    'aria-label': ariaLabel = 'Rating',
    ...rest
  },
  ref,
) {
  const [current, setCurrent] = useControllableState<number>({
    value,
    defaultValue,
    onChange,
  });
  const [hoverVal, setHoverVal] = useState<number | null>(null);
  const [poppedIndex, setPoppedIndex] = useState<number | null>(null);

  const interactive = !readOnly && !disabled;
  const displayVal = hoverVal ?? current;
  const iconPx = typeof size === 'number' ? size : SIZE_MAP[size];

  const updateHover = (next: number | null) => {
    setHoverVal(next);
    onHoverChange?.(next);
  };

  const commitValue = (next: number, index?: number) => {
    if (!interactive) return;
    const finalVal = clearable && next === current ? 0 : clamp(next, 0, max);
    setCurrent(finalVal);
    if (animated && index !== undefined && finalVal > 0) {
      setPoppedIndex(index);
      setTimeout(() => setPoppedIndex((prev) => (prev === index ? null : prev)), 260);
    }
  };

  const resolveStepFromPointer = (e: MouseEvent<HTMLButtonElement>, index: number) => {
    if (precision === 1) return index;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = rect.width > 0 ? (e.clientX - rect.left) / rect.width : 1;
    return ratio <= 0.5 ? index - 0.5 : index;
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!interactive) return;
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      next = clamp(Math.round((current + precision) * 2) / 2, 0, max);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      next = clamp(Math.round((current - precision) * 2) / 2, clearable ? 0 : precision, max);
    } else if (e.key === 'Home') {
      next = clearable ? 0 : precision;
    } else if (e.key === 'End') {
      next = max;
    } else if ((e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') && clearable) {
      next = 0;
    }
    if (next !== null) {
      e.preventDefault();
      setCurrent(next);
    }
  };

  const renderGlyph = (state: RatingIconState, isFilledLayer: boolean) => {
    if (typeof icon === 'function') return icon(state);
    if (!isFilledLayer && emptyIcon !== undefined) return emptyIcon;
    if (isPreset(icon)) return <Icon name={PRESET_ICON_MAP[icon]} size={iconPx} />;
    return icon;
  };

  const items = Array.from({ length: max }, (_, i) => i + 1);

  return (
    <div
      ref={ref}
      role={readOnly ? 'img' : 'slider'}
      aria-label={readOnly ? `${ariaLabel}: ${current} out of ${max}` : ariaLabel}
      aria-valuemin={readOnly ? undefined : 0}
      aria-valuemax={readOnly ? undefined : max}
      aria-valuenow={readOnly ? undefined : current}
      aria-valuetext={readOnly ? undefined : labels?.[Math.ceil(current) - 1] ?? `${current} out of ${max}`}
      aria-disabled={disabled || undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={handleKeyDown}
      onMouseLeave={() => interactive && updateHover(null)}
      className={cx(
        'tk-rating',
        colorClass(color),
        animated && 'tk-rating--animated',
        readOnly && 'tk-rating--readonly',
        disabled && 'tk-rating--disabled',
        className,
      )}
      style={{ '--tk-rating-size': `${iconPx}px`, ...style } as React.CSSProperties}
      {...rest}
    >
      {name ? <input type="hidden" name={name} value={current} /> : null}
      <div className="tk-rating__items">
        {items.map((idx) => {
          const filled = displayVal >= idx;
          const half = !filled && precision === 0.5 && displayVal >= idx - 0.5;
          const active = hoverVal !== null && Math.ceil(hoverVal) === idx;
          const labelText = labels?.[idx - 1] ?? `${idx} ${idx === 1 ? 'star' : 'stars'}`;
          const state: RatingIconState = { index: idx, filled, half, active };

          const content = (
            <span className="tk-rating__glyph">
              <span className={cx('tk-rating__layer', 'tk-rating__layer--empty', filled && 'tk-rating__layer--hidden')}>
                {renderGlyph(state, false)}
              </span>
              {(filled || half) ? (
                <span className={cx('tk-rating__layer', 'tk-rating__layer--filled', half && 'tk-rating__layer--half')}>
                  {renderGlyph(state, true)}
                </span>
              ) : null}
            </span>
          );

          if (!interactive) {
            return (
              <span key={idx} className="tk-rating__item" title={labels?.[idx - 1]}>
                {content}
              </span>
            );
          }

          return (
            <button
              key={idx}
              type="button"
              tabIndex={-1}
              aria-label={labelText}
              title={labels?.[idx - 1]}
              className={cx('tk-rating__item', 'tk-rating__btn', poppedIndex === idx && 'tk-rating__item--pop')}
              onMouseMove={(e) => updateHover(resolveStepFromPointer(e, idx))}
              onClick={(e) => commitValue(resolveStepFromPointer(e, idx), idx)}
            >
              {content}
            </button>
          );
        })}
      </div>
      {showValue ? <span className="tk-rating__value">{current} / {max}</span> : null}
    </div>
  );
});
