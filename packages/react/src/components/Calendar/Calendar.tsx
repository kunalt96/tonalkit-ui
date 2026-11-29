import { forwardRef, useEffect, useId, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent } from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon/Icon';
import { addDays, addMonths, compareDay, isSameDay, isSameMonth, keyOf, monthGrid, startOfDay, startOfMonth } from './dates';

export interface DateRange { start: Date | null; end: Date | null }

interface BaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** Month shown (controlled). Only the year and month are used. */
  month?: Date;
  /** Month shown initially when uncontrolled. Defaults to the selected date or today. */
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  /** BCP 47 locale for month and weekday names. Default `en-US`. */
  locale?: string;
  /** First day of the week: 0 = Sunday … 6 = Saturday. Default `0`. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Earliest selectable date. */
  min?: Date;
  /** Latest selectable date. */
  max?: Date;
  /** Return `true` to make a date unselectable. */
  disabledDate?: (date: Date) => boolean;
  /** Show days of the neighbouring months. Default `true`. */
  showOutsideDays?: boolean;
  /** Show a "Today" shortcut button. */
  showToday?: boolean;
  disabled?: boolean;
}

export interface SingleCalendarProps extends BaseProps {
  mode?: 'single';
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date) => void;
}

export interface RangeCalendarProps extends BaseProps {
  mode: 'range';
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
}

export type CalendarProps = SingleCalendarProps | RangeCalendarProps;

const emptyRange: DateRange = { start: null, end: null };

/** Month calendar for picking a date or a date range, with keyboard navigation and a year picker. */
export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(props, ref) {
  const {
    mode = 'single', month: monthProp, defaultMonth, onMonthChange, locale = 'en-US', weekStartsOn = 0, min, max, disabledDate,
    showOutsideDays = true, showToday, disabled, className, value: _v, defaultValue: _dv, onChange: _oc, ...rest
  } = props as BaseProps & { mode?: 'single' | 'range'; value?: unknown; defaultValue?: unknown; onChange?: unknown };
  const isRange = mode === 'range';

  const [selected, setSelected] = useControllableState<Date | DateRange | null>({
    value: props.value as Date | DateRange | null | undefined,
    defaultValue: (props.defaultValue as Date | DateRange | null | undefined) ?? (isRange ? emptyRange : null),
    onChange: (v) => (props.onChange as ((v: Date | DateRange) => void) | undefined)?.(v as Date | DateRange),
  });
  const range = isRange ? ((selected as DateRange | null) ?? emptyRange) : emptyRange;
  const single = !isRange ? (selected as Date | null) : null;

  const today = useMemo(() => startOfDay(new Date()), []);
  const initial = defaultMonth ?? (isRange ? range.start : single) ?? today;
  const [month, setMonthState] = useControllableState<Date>({ value: monthProp ? startOfMonth(monthProp) : undefined, defaultValue: startOfMonth(initial), onChange: onMonthChange });
  const [view, setView] = useState<'days' | 'years'>('days');
  const [focusDate, setFocusDate] = useState<Date>(() => (single && isSameMonth(single, month) ? single : isSameMonth(today, month) ? today : month));
  const [hover, setHover] = useState<Date | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const shouldFocus = useRef(false);
  const titleId = useId();

  const setMonth = (d: Date) => setMonthState(startOfMonth(d));
  const weeks = useMemo(() => monthGrid(month, weekStartsOn), [month, weekStartsOn]);
  const monthLabel = useMemo(() => new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month), [locale, month]);
  const weekdays = useMemo(() => {
    const short = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const long = new Intl.DateTimeFormat(locale, { weekday: 'long' });
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(2023, 0, 1 + ((i + weekStartsOn) % 7)); return { short: short.format(d), long: long.format(d) }; });
  }, [locale, weekStartsOn]);
  const dayLabel = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), [locale]);

  const isDisabled = (d: Date) => !!disabled || (!!min && compareDay(d, min) < 0) || (!!max && compareDay(d, max) > 0) || !!disabledDate?.(d);

  useEffect(() => {
    if (!shouldFocus.current) return;
    shouldFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${keyOf(focusDate)}"]`)?.focus();
  });

  const moveFocus = (d: Date) => {
    shouldFocus.current = true;
    setFocusDate(d);
    if (!isSameMonth(d, month)) setMonth(d);
  };

  const pick = (d: Date) => {
    if (isDisabled(d)) return;
    setFocusDate(d);
    if (!isRange) { setSelected(d); if (!isSameMonth(d, month)) setMonth(d); return; }
    const { start, end } = range;
    if (!start || (start && end)) setSelected({ start: d, end: null });
    else if (compareDay(d, start) < 0) setSelected({ start: d, end: null });
    else setSelected({ start, end: d });
    if (!isSameMonth(d, month)) setMonth(d);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, Date | undefined> = {
      ArrowLeft: addDays(focusDate, -1), ArrowRight: addDays(focusDate, 1), ArrowUp: addDays(focusDate, -7), ArrowDown: addDays(focusDate, 7),
      PageUp: addMonths(focusDate, e.shiftKey ? -12 : -1), PageDown: addMonths(focusDate, e.shiftKey ? 12 : 1),
      Home: addDays(focusDate, -((focusDate.getDay() - weekStartsOn + 7) % 7)), End: addDays(focusDate, 6 - ((focusDate.getDay() - weekStartsOn + 7) % 7)),
    };
    const next = map[e.key];
    if (next) { e.preventDefault(); moveFocus(next); }
  };

  const years = useMemo(() => { const y = month.getFullYear(); return Array.from({ length: 25 }, (_, i) => y - 12 + i); }, [month]);
  const previewEnd = isRange && range.start && !range.end ? hover : range.end;

  return (
    <div ref={ref} className={cx('tk-cal', disabled && 'tk-cal--disabled', className)} {...rest}>
      <div className="tk-cal__header">
        <button type="button" className="tk-cal__title" id={titleId} aria-live="polite" aria-expanded={view === 'years'} onClick={() => setView(view === 'days' ? 'years' : 'days')} disabled={disabled}>
          {monthLabel}
          <Icon name={view === 'years' ? 'expand-less' : 'expand-more'} size={20} />
        </button>
        <div className="tk-cal__nav">
          <button type="button" className="tk-cal__navbtn" aria-label="Previous month" disabled={disabled || view === 'years'} onClick={() => setMonth(addMonths(month, -1))}><Icon name="chevron-left" /></button>
          <button type="button" className="tk-cal__navbtn" aria-label="Next month" disabled={disabled || view === 'years'} onClick={() => setMonth(addMonths(month, 1))}><Icon name="chevron-right" /></button>
        </div>
      </div>
      {view === 'years' ? (
        <div className="tk-cal__years" role="listbox" aria-label="Select year">
          {years.map((y) => (
            <button key={y} type="button" role="option" aria-selected={y === month.getFullYear()} className={cx('tk-cal__year', y === month.getFullYear() && 'tk-cal__year--selected', y === today.getFullYear() && 'tk-cal__year--today')} onClick={() => { setMonth(new Date(y, month.getMonth(), 1)); setFocusDate(new Date(y, month.getMonth(), 1)); setView('days'); }}>
              {y}
            </button>
          ))}
        </div>
      ) : (
        <div ref={gridRef} role="grid" aria-labelledby={titleId} className="tk-cal__grid" onKeyDown={onKey} onMouseLeave={() => setHover(null)}>
          <div role="row" className="tk-cal__row">
            {weekdays.map((w, i) => <div key={i} role="columnheader" className="tk-cal__weekday" aria-label={w.long}>{w.short.slice(0, 2)}</div>)}
          </div>
          {weeks.map((week, wi) => (
            <div key={wi} role="row" className="tk-cal__row">
              {week.map((d) => {
                const outside = !isSameMonth(d, month);
                if (outside && !showOutsideDays) return <div key={keyOf(d)} role="gridcell" className="tk-cal__cell" />;
                const sel = isRange ? isSameDay(d, range.start) || isSameDay(d, range.end) : isSameDay(d, single);
                const lo = range.start && previewEnd ? (compareDay(range.start, previewEnd) <= 0 ? range.start : previewEnd) : null;
                const hi = range.start && previewEnd ? (compareDay(range.start, previewEnd) <= 0 ? previewEnd : range.start) : null;
                const inRange = isRange && !!lo && !!hi && compareDay(d, lo) > 0 && compareDay(d, hi) < 0;
                const isStart = isRange && !!lo && isSameDay(d, lo) && !!hi && !isSameDay(lo, hi);
                const isEnd = isRange && !!hi && isSameDay(d, hi) && !!lo && !isSameDay(lo, hi);
                const dis = isDisabled(d);
                return (
                  <div key={keyOf(d)} role="gridcell" className={cx('tk-cal__cell', inRange && 'tk-cal__cell--range', isStart && 'tk-cal__cell--range-start', isEnd && 'tk-cal__cell--range-end')} aria-selected={sel || inRange || undefined}>
                    <button
                      type="button"
                      data-date={keyOf(d)}
                      tabIndex={isSameDay(d, focusDate) ? 0 : -1}
                      aria-label={dayLabel.format(d)}
                      aria-current={isSameDay(d, today) ? 'date' : undefined}
                      aria-disabled={dis || undefined}
                      disabled={dis}
                      className={cx('tk-cal__day', sel && 'tk-cal__day--selected', isSameDay(d, today) && 'tk-cal__day--today', outside && 'tk-cal__day--outside')}
                      onClick={() => pick(d)}
                      onMouseEnter={() => setHover(d)}
                      onFocus={() => setFocusDate(d)}
                    >
                      {d.getDate()}
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}
      {showToday && view === 'days' ? (
        <div className="tk-cal__footer"><button type="button" className="tk-cal__today" disabled={disabled || isDisabled(today)} onClick={() => { pick(today); moveFocus(today); }}>Today</button></div>
      ) : null}
    </div>
  );
});
