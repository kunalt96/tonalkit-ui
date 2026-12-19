import {
  forwardRef,
  useMemo,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { Chip } from '../Chip/Chip';
import { Icon } from '../Icon/Icon';
import { Radio, RadioGroup } from '../Radio/Radio';
import { Sidebar, type SidebarItem } from '../Sidebar/Sidebar';
import {
  useFilterEngine,
  type ActiveFilterChip,
  type FilterApplyResult,
  type FilterDefinition,
  type FilterMode,
  type FilterState,
} from './useFilterEngine';

export interface FilterProps<T = Record<string, unknown>>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children' | 'title'> {
  /** Filter attribute definitions (`SINGLE_SELECT` / `MULTI_SELECT`). */
  filters: FilterDefinition<T>[];
  /** Data array to filter in `'client'` mode (optional in `'server'` mode). */
  data?: T[];
  /** Filtering mode. Default `'client'` (Beta V1 supports client-side filtering; server mode emits state). */
  mode?: FilterMode;
  /** Controlled applied filter state. */
  value?: FilterState;
  /** Initial applied filter state (uncontrolled). Default `{}`. */
  defaultValue?: FilterState;
  /** Called whenever applied filters change. */
  onChange?: (filters: FilterState) => void;
  /** Called when the user clicks Apply (returns filtered data, count, filters, and chips). */
  onApply?: (result: FilterApplyResult<T>) => void;
  /** Called when all filters are cleared. */
  onClear?: () => void;
  /** Trigger button label. Default `'Filters'`. */
  buttonLabel?: ReactNode;
  /** Sidebar drawer title. Default `'Filters'`. */
  title?: ReactNode;
  /** Show the Clear All button at the top right of the sidebar. Default `true`. */
  showClearAll?: boolean;
  /** Clear All button label. Default `'Clear all'`. */
  clearAllLabel?: ReactNode;
  /** Show the Close button at the bottom left of the sidebar. Default `true`. */
  showCloseButton?: boolean;
  /** Close button label. Default `'Close'`. */
  closeLabel?: ReactNode;
  /** Apply button label at the bottom right of the sidebar. Default `'Apply'`. */
  applyLabel?: ReactNode;
  /** Show selected filter chips beside/below the trigger button. Default `true`. */
  showChips?: boolean;
  /** Custom label formatter for active chips. */
  formatChipLabel?: (chip: ActiveFilterChip) => ReactNode;
  /** Controlled sidebar open state. */
  open?: boolean;
  /** Initial sidebar open state. Default `false`. */
  defaultOpen?: boolean;
  /** Called when the sidebar opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Sidebar drawer width in px. Default `320`. */
  sidebarWidth?: number;
  /** Optional render prop receiving the filtered result and engine helpers. */
  children?: (result: {
    filteredData: T[];
    totalAppliedCount: number;
    appliedFilters: FilterState;
    activeChips: ActiveFilterChip[];
    clearAll: () => void;
  }) => ReactNode;
}

/**
 * Generic Filter component (BETA) reusing TonalKit `Sidebar`, `Button`, `Chip`,
 * `RadioGroup`/`Radio`, `Checkbox`, and `Icon`.
 */
function FilterInner<T = Record<string, unknown>>(
  {
    filters,
    data = [],
    mode = 'client',
    value,
    defaultValue = {},
    onChange,
    onApply,
    onClear,
    buttonLabel = 'Filters',
    title = 'Filters',
    showClearAll = true,
    clearAllLabel = 'Clear all',
    showCloseButton = true,
    closeLabel = 'Close',
    applyLabel = 'Apply',
    showChips = true,
    formatChipLabel,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    sidebarWidth = 320,
    children,
    className,
    ...rest
  }: FilterProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const [isOpen, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });

  const engine = useFilterEngine<T>({
    filters,
    data,
    mode,
    value,
    defaultValue,
    onChange,
    onApply,
    onClear,
  });

  const handleOpen = () => {
    engine.resetDraft();
    setOpen(true);
  };

  const handleClose = () => {
    engine.resetDraft();
    setOpen(false);
  };

  const handleApply = () => {
    engine.applyFilters();
    setOpen(false);
  };

  const handleClearAll = () => {
    engine.clearAll();
  };

  const sidebarItems = useMemo<SidebarItem[]>(
    () =>
      filters.map((def) => ({
        id: def.field,
        heading: true,
        label: (
          <div className="tk-filter__group">
            <div className="tk-filter__group-label">{def.label}</div>
            {def.type === 'SINGLE_SELECT' ? (
              <RadioGroup
                value={typeof engine.draftFilters[def.field] === 'string' ? (engine.draftFilters[def.field] as string) : ''}
                onChange={(val) => engine.setDraftValue(def.field, val)}
                className="tk-filter__options"
              >
                {def.options.map((opt) => (
                  <Radio key={opt.value} value={opt.value} label={opt.label} disabled={opt.disabled} />
                ))}
              </RadioGroup>
            ) : (
              <div className="tk-filter__options">
                {def.options.map((opt) => {
                  const selectedList = Array.isArray(engine.draftFilters[def.field])
                    ? (engine.draftFilters[def.field] as string[])
                    : [];
                  return (
                    <Checkbox
                      key={opt.value}
                      checked={selectedList.includes(opt.value)}
                      disabled={opt.disabled}
                      label={opt.label}
                      onChange={() => engine.toggleDraftOption(def.field, opt.value)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        ),
      })),
    [filters, engine],
  );

  return (
    <div ref={ref} className={cx('tk-filter', className)} {...rest}>
      <div className="tk-filter__bar">
        <Button
          variant="outlined"
          startIcon={<Icon name="settings" size={18} />}
          badge={engine.totalAppliedCount > 0 ? engine.totalAppliedCount : undefined}
          onClick={handleOpen}
          aria-expanded={isOpen}
        >
          {buttonLabel}
        </Button>

        {showChips && engine.activeChips.length > 0 ? (
          <div className="tk-filter__chips" aria-label="Applied filters">
            {engine.activeChips.map((chip) => (
              <Chip
                key={`${chip.field}-${chip.value}`}
                variant="input"
                size="sm"
                onDelete={() => engine.removeFilter(chip.field, chip.value)}
              >
                {formatChipLabel ? formatChipLabel(chip) : `${chip.fieldLabel}: ${chip.label}`}
              </Chip>
            ))}
          </div>
        ) : null}
      </div>

      <Sidebar
        variant="temporary"
        open={isOpen}
        onClose={handleClose}
        width={sidebarWidth}
        aria-label={typeof title === 'string' ? title : 'Filters'}
        className="tk-filter__sidebar"
        header={
          <div className="tk-filter__header">
            <span className="tk-filter__title">{title}</span>
            {showClearAll ? (
              <Button
                size="sm"
                variant="text"
                onClick={handleClearAll}
                disabled={engine.draftCount === 0 && engine.totalAppliedCount === 0}
              >
                {clearAllLabel}
              </Button>
            ) : null}
          </div>
        }
        items={sidebarItems}
        footer={
          <div className="tk-filter__footer">
            {showCloseButton ? (
              <Button size="sm" variant="outlined" onClick={handleClose}>
                {closeLabel}
              </Button>
            ) : (
              <span />
            )}
            <Button size="sm" variant="filled" onClick={handleApply}>
              {applyLabel}
            </Button>
          </div>
        }
      />

      {children
        ? children({
            filteredData: engine.filteredData,
            totalAppliedCount: engine.totalAppliedCount,
            appliedFilters: engine.appliedFilters,
            activeChips: engine.activeChips,
            clearAll: engine.clearAll,
          })
        : null}
    </div>
  );
}

/** Generic Filter UI component (BETA) with sidebar drawer, chips, badge count, and headless `useFilterEngine` hook. */
export const Filter = forwardRef(FilterInner) as <T = Record<string, unknown>>(
  props: FilterProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement | null;
