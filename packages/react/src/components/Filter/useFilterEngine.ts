import { useCallback, useMemo, useState } from 'react';
import { useControllableState } from '../../hooks/useControllableState';

export type FilterType = 'SINGLE_SELECT' | 'MULTI_SELECT';
export type FilterMode = 'client' | 'server';

export interface FilterOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FilterDefinition<T = Record<string, unknown>> {
  /** Data field key or unique identifier for this filter. */
  field: string;
  /** Human-readable group heading shown in the sidebar and chips. */
  label: string;
  /** Filter selection type (`SINGLE_SELECT` uses Radio, `MULTI_SELECT` uses Checkbox). */
  type: FilterType;
  /** Available selectable options. */
  options: FilterOption[];
  /** Optional custom value accessor for nested/computed fields. */
  getValue?: (item: T) => unknown;
}

export type FilterValue = string | string[];
export type FilterState = Record<string, FilterValue>;

export interface ActiveFilterChip {
  field: string;
  fieldLabel: string;
  value: string;
  label: string;
}

export interface FilterApplyResult<T> {
  filters: FilterState;
  filteredData: T[];
  totalAppliedCount: number;
  activeChips: ActiveFilterChip[];
}

export interface UseFilterEngineOptions<T = Record<string, unknown>> {
  /** Filter attribute definitions. */
  filters: FilterDefinition<T>[];
  /** Input dataset (required for `'client'` mode; omitted/empty in `'server'` mode). */
  data?: T[];
  /** `'client'` filters `data` locally; `'server'` leaves filtering to the caller. Default `'client'`. */
  mode?: FilterMode;
  /** Controlled applied filter state. */
  value?: FilterState;
  /** Initial applied filter state (uncontrolled). Default `{}`. */
  defaultValue?: FilterState;
  /** Called whenever applied filters change. */
  onChange?: (filters: FilterState) => void;
  /** Called when `applyFilters()` commits draft filters. */
  onApply?: (result: FilterApplyResult<T>) => void;
  /** Called when all filters are cleared. */
  onClear?: () => void;
}

export interface UseFilterEngineReturn<T = Record<string, unknown>> {
  /** Filtered dataset (returns `data` untouched in `'server'` mode). */
  filteredData: T[];
  /** Currently applied filter state. */
  appliedFilters: FilterState;
  /** Pending draft filter state (before clicking Apply). */
  draftFilters: FilterState;
  /** Total count of applied filter values across all fields. */
  totalAppliedCount: number;
  /** Total count of draft filter values across all fields. */
  draftCount: number;
  /** Flattened active filter chips ready to render with `<Chip>`. */
  activeChips: ActiveFilterChip[];
  /** True when `draftFilters` differs from `appliedFilters`. */
  hasPendingChanges: boolean;
  /** Set the draft value for a single filter field. */
  setDraftValue: (field: string, value: FilterValue | undefined) => void;
  /** Toggle an option in `draftFilters` (handles both `SINGLE_SELECT` and `MULTI_SELECT`). */
  toggleDraftOption: (field: string, optionValue: string) => void;
  /** Commit `draftFilters` to `appliedFilters` and fire `onApply`. */
  applyFilters: () => FilterApplyResult<T>;
  /** Discard pending draft edits and sync back to `appliedFilters`. */
  resetDraft: () => void;
  /** Clear all draft filters (without immediately committing). */
  clearDraft: () => void;
  /** Clear both draft and applied filters immediately and fire `onClear`. */
  clearAll: () => void;
  /** Remove a single applied chip (field or specific option value in `MULTI_SELECT`). */
  removeFilter: (field: string, optionValue?: string) => void;
}

function countFilters(state: FilterState): number {
  let count = 0;
  for (const val of Object.values(state)) {
    if (Array.isArray(val)) count += val.length;
    else if (val !== '') count += 1;
  }
  return count;
}

function normalizeState(state: FilterState): FilterState {
  const out: FilterState = {};
  for (const [k, v] of Object.entries(state)) {
    if (Array.isArray(v)) {
      if (v.length > 0) out[k] = [...v].sort();
    } else if (v !== '') {
      out[k] = v;
    }
  }
  return out;
}

function statesEqual(a: FilterState, b: FilterState): boolean {
  return JSON.stringify(normalizeState(a)) === JSON.stringify(normalizeState(b));
}

function buildChips<T>(state: FilterState, defs: FilterDefinition<T>[]): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];
  for (const def of defs) {
    const val = state[def.field];
    if (!val) continue;
    const values = Array.isArray(val) ? val : [val];
    for (const v of values) {
      if (!v) continue;
      const opt = def.options.find((o) => o.value === v);
      chips.push({
        field: def.field,
        fieldLabel: def.label,
        value: v,
        label: opt ? opt.label : v,
      });
    }
  }
  return chips;
}

function applyClientFilters<T>(
  data: T[],
  state: FilterState,
  defs: FilterDefinition<T>[],
): T[] {
  const activeDefs = defs.filter((def) => {
    const val = state[def.field];
    return Array.isArray(val) ? val.length > 0 : !!val;
  });
  if (activeDefs.length === 0) return data;

  return data.filter((item) =>
    // AND across filter fields; OR within a MULTI_SELECT field
    activeDefs.every((def) => {
      const target = state[def.field];
      const raw = def.getValue
        ? def.getValue(item)
        : item && typeof item === 'object'
          ? (item as Record<string, unknown>)[def.field]
          : undefined;
      if (raw === undefined || raw === null) return false;

      if (def.type === 'SINGLE_SELECT') {
        const selected = String(target);
        return Array.isArray(raw) ? raw.map(String).includes(selected) : String(raw) === selected;
      }

      const selectedList = Array.isArray(target) ? target : [String(target)];
      if (Array.isArray(raw)) {
        const itemVals = raw.map(String);
        return selectedList.some((s) => itemVals.includes(s));
      }
      return selectedList.includes(String(raw));
    }),
  );
}

/**
 * Headless core filter engine hook (Beta).
 * Manages draft vs. applied state for `SINGLE_SELECT` and `MULTI_SELECT` filters with
 * AND semantics across fields and OR semantics within multi-select fields.
 */
export function useFilterEngine<T = Record<string, unknown>>({
  filters,
  data = [],
  mode = 'client',
  value,
  defaultValue = {},
  onChange,
  onApply,
  onClear,
}: UseFilterEngineOptions<T>): UseFilterEngineReturn<T> {
  const [appliedFilters, setAppliedFilters] = useControllableState<FilterState>({
    value,
    defaultValue,
    onChange,
  });
  const [draftFilters, setDraftFilters] = useState<FilterState>(appliedFilters);

  const filteredData = useMemo(
    () => (mode === 'client' ? applyClientFilters(data, appliedFilters, filters) : data),
    [data, appliedFilters, filters, mode],
  );

  const totalAppliedCount = useMemo(() => countFilters(appliedFilters), [appliedFilters]);
  const draftCount = useMemo(() => countFilters(draftFilters), [draftFilters]);
  const activeChips = useMemo(() => buildChips(appliedFilters, filters), [appliedFilters, filters]);
  const hasPendingChanges = useMemo(
    () => !statesEqual(draftFilters, appliedFilters),
    [draftFilters, appliedFilters],
  );

  const setDraftValue = useCallback((field: string, nextVal: FilterValue | undefined) => {
    setDraftFilters((prev) => {
      const next = { ...prev };
      if (nextVal === undefined || nextVal === '' || (Array.isArray(nextVal) && nextVal.length === 0)) {
        delete next[field];
      } else {
        next[field] = nextVal;
      }
      return next;
    });
  }, []);

  const toggleDraftOption = useCallback(
    (field: string, optionValue: string) => {
      const def = filters.find((f) => f.field === field);
      setDraftFilters((prev) => {
        const next = { ...prev };
        if (def?.type === 'SINGLE_SELECT') {
          if (next[field] === optionValue) delete next[field];
          else next[field] = optionValue;
          return next;
        }
        const current = Array.isArray(next[field]) ? (next[field] as string[]) : [];
        const updated = current.includes(optionValue)
          ? current.filter((v) => v !== optionValue)
          : [...current, optionValue];
        if (updated.length === 0) delete next[field];
        else next[field] = updated;
        return next;
      });
    },
    [filters],
  );

  const applyFilters = useCallback((): FilterApplyResult<T> => {
    const committed = normalizeState(draftFilters);
    const nextFiltered = mode === 'client' ? applyClientFilters(data, committed, filters) : data;
    const nextChips = buildChips(committed, filters);
    const result: FilterApplyResult<T> = {
      filters: committed,
      filteredData: nextFiltered,
      totalAppliedCount: countFilters(committed),
      activeChips: nextChips,
    };
    setAppliedFilters(committed);
    onApply?.(result);
    return result;
  }, [draftFilters, mode, data, filters, setAppliedFilters, onApply]);

  const resetDraft = useCallback(() => {
    setDraftFilters(appliedFilters);
  }, [appliedFilters]);

  const clearDraft = useCallback(() => {
    setDraftFilters({});
  }, []);

  const clearAll = useCallback(() => {
    setDraftFilters({});
    setAppliedFilters({});
    onClear?.();
  }, [setAppliedFilters, onClear]);

  const removeFilter = useCallback(
    (field: string, optionValue?: string) => {
      const removeFrom = (state: FilterState): FilterState => {
        const next = { ...state };
        const current = next[field];
        if (!current) return next;
        if (Array.isArray(current) && optionValue !== undefined) {
          const updated = current.filter((v) => v !== optionValue);
          if (updated.length === 0) delete next[field];
          else next[field] = updated;
        } else {
          delete next[field];
        }
        return next;
      };
      const nextApplied = removeFrom(appliedFilters);
      setAppliedFilters(nextApplied);
      setDraftFilters((prev) => removeFrom(prev));
    },
    [appliedFilters, setAppliedFilters],
  );

  return {
    filteredData,
    appliedFilters,
    draftFilters,
    totalAppliedCount,
    draftCount,
    activeChips,
    hasPendingChanges,
    setDraftValue,
    toggleDraftOption,
    applyFilters,
    resetDraft,
    clearDraft,
    clearAll,
    removeFilter,
  };
}
