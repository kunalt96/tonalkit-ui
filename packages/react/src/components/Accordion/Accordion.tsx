import { createContext, forwardRef, useContext, useId, type HTMLAttributes, type ReactNode } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { Collapse } from '../Collapse/Collapse';
import { Icon } from '../Icon/Icon';

interface AccordionCtx { open: string[]; toggle: (value: string) => void; variant: AccordionVariant; baseId: string }
type AccordionVariant = 'elevated' | 'outlined' | 'filled' | 'flush';
const Ctx = createContext<AccordionCtx | null>(null);

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** `single` keeps one item open at a time, `multiple` allows several. Default `single`. */
  type?: 'single' | 'multiple';
  /** Allow closing the open item in `single` mode. Default `true`. */
  collapsible?: boolean;
  /** Open item values (controlled). */
  value?: string[];
  defaultValue?: string[];
  /** Called with the list of open item values. */
  onChange?: (value: string[]) => void;
  /** Visual style. Default `outlined`. */
  variant?: AccordionVariant;
}

/** Vertically stacked sections that expand and collapse. */
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  { type = 'single', collapsible = true, value, defaultValue = [], onChange, variant = 'outlined', className, children, ...rest },
  ref,
) {
  const baseId = useId();
  const [open, setOpen] = useControllableState<string[]>({ value, defaultValue, onChange });
  const toggle = (v: string) => {
    const isOpen = open.includes(v);
    if (type === 'multiple') setOpen(isOpen ? open.filter((x) => x !== v) : [...open, v]);
    else if (isOpen) { if (collapsible) setOpen([]); }
    else setOpen([v]);
  };
  return (
    <Ctx.Provider value={{ open, toggle, variant, baseId }}>
      <div ref={ref} className={cx('tk-accordion', `tk-accordion--${variant}`, className)} {...rest}>{children}</div>
    </Ctx.Provider>
  );
});

export interface AccordionItemProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Unique value identifying the item. */
  value: string;
  /** Header text. */
  title: ReactNode;
  /** Secondary header text. */
  subtitle?: ReactNode;
  /** Icon before the title. */
  icon?: ReactNode;
  disabled?: boolean;
}

export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem(
  { value, title, subtitle, icon, disabled, className, children, ...rest },
  ref,
) {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('AccordionItem must be used inside <Accordion>');
  const isOpen = ctx.open.includes(value);
  const headerId = `${ctx.baseId}-h-${value}`;
  const panelId = `${ctx.baseId}-p-${value}`;
  return (
    <div ref={ref} className={cx('tk-accordion__item', isOpen && 'tk-accordion__item--open', disabled && 'tk-accordion__item--disabled', className)} {...rest}>
      <h3 className="tk-accordion__heading">
        <button type="button" id={headerId} className="tk-accordion__trigger" aria-expanded={isOpen} aria-controls={panelId} disabled={disabled} onClick={() => ctx.toggle(value)}>
          {icon ? <span className="tk-accordion__icon">{icon}</span> : null}
          <span className="tk-accordion__titles">
            <span className="tk-accordion__title">{title}</span>
            {subtitle ? <span className="tk-accordion__subtitle">{subtitle}</span> : null}
          </span>
          <Icon name="expand-more" className="tk-accordion__chevron" />
        </button>
      </h3>
      <Collapse open={isOpen} id={panelId} role="region" aria-labelledby={headerId}>
        <div className="tk-accordion__content">{children}</div>
      </Collapse>
    </div>
  );
});
