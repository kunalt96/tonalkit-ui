import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  type UIEvent,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { Icon } from '../Icon/Icon';
import { ProgressBar } from '../Progress/Progress';
import { Skeleton } from '../Skeleton/Skeleton';

export type DataGridRowId = string | number;
export type DataGridAlign = 'start' | 'center' | 'end';
export type DataGridSortDirection = 'asc' | 'desc';
export type DataGridPinSide = 'left' | 'right';
export type DataGridAggregateFn<T> = 'sum' | 'avg' | 'min' | 'max' | 'count' | ((rows: T[]) => ReactNode);

export interface DataGridSortItem {
  id: string;
  direction: DataGridSortDirection;
}

export interface DataGridCellContext<T> {
  value: unknown;
  row: T;
  index: number;
  column: DataGridColumn<T>;
}

export interface DataGridSummaryContext<T> {
  value: unknown;
  rows: T[];
  column: DataGridColumn<T>;
  groupKey?: string;
}

export interface DataGridColumn<T = Record<string, unknown>> {
  /** Unique column identifier. */
  id: string;
  /** Header label or node. */
  header: ReactNode;
  /** Property key or selector function to extract cell value. */
  accessor?: keyof T | ((row: T, index: number) => unknown);
  /** Cell & header text alignment. Default `'start'`. */
  align?: DataGridAlign;
  /** Fixed or CSS width (e.g. `180` or `'20%'`). */
  width?: number | string;
  /** Minimum column width. */
  minWidth?: number | string;
  /** Maximum column width. */
  maxWidth?: number | string;
  /** Custom cell renderer. */
  renderCell?: (ctx: DataGridCellContext<T>) => ReactNode;
  /** Custom header renderer. */
  renderHeader?: (column: DataGridColumn<T>) => ReactNode;
  /** Enable sorting for this column. Default `true` when grid sorting is enabled. */
  sortable?: boolean;
  /** Custom client-side comparator for this column. */
  sortComparator?: (a: T, b: T) => number;
  /** Allow resizing this column (overrides grid `resizable`). */
  resizable?: boolean;
  /** Allow hiding this column in the column visibility menu. Default `true`. */
  hideable?: boolean;
  /** Pin/stick this column to `'left'` or `'right'`. */
  pinned?: DataGridPinSide;
  /** Aggregation function for summary footer / group summaries. */
  aggregate?: DataGridAggregateFn<T>;
  /** Custom formatter for aggregated summary values. */
  renderSummary?: (ctx: DataGridSummaryContext<T>) => ReactNode;
}

export interface DataGridGroupContext<T> {
  groupKey: string;
  groupPath: string[];
  depth: number;
  count: number;
  expanded: boolean;
  loading?: boolean;
  rows: T[];
}

export interface DataGridGroupNode {
  key: string;
  count?: number;
  hasChildren?: boolean;
}

export interface DataGridQueryParams {
  page: number;
  pageSize: number;
  sortModel: DataGridSortItem[];
  quickFilter?: string;
  groupPath?: string[];
}

export interface DataGridDataSourceResult<T> {
  rows: T[];
  rowCount?: number;
  groups?: DataGridGroupNode[];
}

export interface DataGridDataSource<T = Record<string, unknown>> {
  /** Fetch root rows (or root groups) on mount, page, or sort change. */
  fetchRows: (params: DataGridQueryParams) => Promise<DataGridDataSourceResult<T>>;
  /** Lazily fetch child rows or sub-groups when a group at `groupPath` is expanded. */
  fetchGroupChildren?: (
    params: DataGridQueryParams & { groupPath: string[] },
  ) => Promise<DataGridDataSourceResult<T>>;
}

export type DataGridGroupBy<T> = string | ((row: T) => string);

export type DataGridDisplayRow<T> =
  | {
    type: 'group';
    key: string;
    groupKey: string;
    groupPath: string[];
    depth: number;
    count: number;
    expanded: boolean;
    loading?: boolean;
    rows: T[];
  }
  | { type: 'data'; key: DataGridRowId; row: T; dataIndex: number; depth: number };

export interface DataGridSlots<T = Record<string, unknown>> {
  toolbar?: ReactNode;
  footer?: ReactNode;
  empty?: ReactNode;
  noResults?: ReactNode;
  error?: ReactNode;
  loading?: ReactNode;
  /** Global custom cell renderer (used when column `renderCell` is omitted). */
  cell?: (ctx: DataGridCellContext<T>) => ReactNode;
  /** Global custom header cell renderer (used when column `renderHeader` is omitted). */
  headerCell?: (column: DataGridColumn<T>) => ReactNode;
  /** Custom group header renderer. */
  groupHeader?: (ctx: DataGridGroupContext<T>) => ReactNode;
  /** Custom summary footer row content. */
  summaryRow?: ReactNode;
}

export interface DataGridProps<T = Record<string, unknown>>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Data rows (optional when `dataSource` is provided). */
  rows?: T[];
  /** Typed column definitions. */
  columns: DataGridColumn<T>[];
  /** Unique row ID resolver. Defaults to `row.id` or row index. */
  getRowId?: (row: T, index: number) => DataGridRowId;
  /** Built-in API data source for root fetching and lazy nested group loading. */
  dataSource?: DataGridDataSource<T>;

  /* ---- Sorting ---- */
  sortMode?: 'single' | 'multiple' | 'none';
  sortingMode?: 'client' | 'server';
  sortModel?: DataGridSortItem[];
  defaultSortModel?: DataGridSortItem[];
  onSortModelChange?: (model: DataGridSortItem[]) => void;

  /* ---- Selection ---- */
  selectionMode?: 'none' | 'single' | 'multiple';
  selectedRowIds?: DataGridRowId[];
  defaultSelectedRowIds?: DataGridRowId[];
  onSelectedRowIdsChange?: (ids: DataGridRowId[]) => void;
  selectOnRowClick?: boolean;
  isRowSelectable?: (row: T) => boolean;

  /* ---- Column Operations ---- */
  /** Enable drag-to-resize handles on column headers. Default `false`. */
  resizable?: boolean;
  /** Controlled column widths (`{ [columnId]: widthPx }`). */
  columnWidths?: Record<string, number>;
  /** Called when a column is resized. */
  onColumnWidthsChange?: (widths: Record<string, number>) => void;
  /** Controlled column visibility (`{ [columnId]: boolean }`). */
  columnVisibility?: Record<string, boolean>;
  /** Initial column visibility. */
  defaultColumnVisibility?: Record<string, boolean>;
  /** Called when column visibility changes. */
  onColumnVisibilityChange?: (visibility: Record<string, boolean>) => void;
  /** Show a built-in "Columns" visibility toggle menu in the toolbar. Default `false`. */
  showColumnMenu?: boolean;

  /* ---- Quick Filter, Export & Density ---- */
  /** Show a built-in quick search input in the toolbar. Default `false`. */
  showQuickFilter?: boolean;
  /** Controlled quick filter text. */
  quickFilterValue?: string;
  /** Initial quick filter text. */
  defaultQuickFilterValue?: string;
  /** Called when quick filter text changes. */
  onQuickFilterChange?: (value: string) => void;
  /** Placeholder for quick filter input. Default `'Search…'`. */
  quickFilterPlaceholder?: string;
  /** Client-side or server-side filtering. Default `'client'` (or `'server'` with `dataSource`). */
  filterMode?: 'client' | 'server';
  /** Show an Export CSV button in the toolbar. Default `false`. */
  showExport?: boolean;
  /** Filename for CSV export. Default `'datagrid-export.csv'`. */
  exportFilename?: string;
  /** Show a density toggle button (Comfortable / Compact) in the toolbar. Default `false`. */
  showDensityToggle?: boolean;

  /* ---- Master-Detail Expandable Rows ---- */
  /** Render an expandable detail panel beneath a data row. */
  renderRowDetail?: (row: T) => ReactNode;
  /** Controlled expanded detail row IDs. */
  expandedRowIds?: DataGridRowId[];
  /** Initial expanded detail row IDs. */
  defaultExpandedRowIds?: DataGridRowId[];
  /** Called when expanded detail row IDs change. */
  onExpandedRowIdsChange?: (ids: DataGridRowId[]) => void;

  /* ---- Virtualization & Infinite Scroll ---- */
  virtualized?: boolean;
  rowHeight?: number;
  overscan?: number;
  estimateRowHeight?: (index: number, item: DataGridDisplayRow<T>) => number;
  height?: number | string;
  maxHeight?: number | string;
  onEndReached?: () => void;
  endReachedThreshold?: number;

  /* ---- Pagination ---- */
  pagination?: boolean;
  paginationMode?: 'client' | 'server';
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  pageSize?: number;
  defaultPageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  rowCount?: number;

  /* ---- Grouping & Aggregation ---- */
  /** Group rows by one or multiple (nested n-level) column IDs or selectors. */
  groupBy?: DataGridGroupBy<T> | DataGridGroupBy<T>[];
  /** Controlled expanded group keys (for nested groups, joined with `'/'` e.g. `'Eng/Frontend'`). */
  expandedGroupKeys?: string[];
  /** Initial expanded group keys. */
  defaultExpandedGroupKeys?: string[];
  /** Called when expanded group keys change. */
  onExpandedGroupKeysChange?: (keys: string[]) => void;
  /** Expand all client-side groups by default when controlled/default keys are omitted. Default `true`. */
  defaultExpandAllGroups?: boolean;
  /** Make group headers sticky below the column header while scrolling. Default `false`. */
  stickyGroupHeaders?: boolean;
  /** Custom group header renderer. */
  renderGroupHeader?: (ctx: DataGridGroupContext<T>) => ReactNode;
  /** Show a summary/aggregation footer row at the bottom of the grid. Default `false`. */
  showSummaryFooter?: boolean;
  /** Label in the first column of the summary footer when it has no `aggregate`. Default `'Summary'`. */
  summaryLabel?: ReactNode;

  /* ---- States & Slots ---- */
  loading?: boolean;
  loadingRows?: number;
  error?: boolean | ReactNode;
  onRetry?: () => void;
  isFiltered?: boolean;
  emptyText?: ReactNode;
  noResultsText?: ReactNode;
  slots?: DataGridSlots<T>;

  /* ---- Appearance & Events ---- */
  dense?: boolean;
  striped?: boolean;
  onRowClick?: (row: T, index: number, event: MouseEvent<HTMLDivElement>) => void;
  'aria-label'?: string;
}

const EMPTY_ROWS: never[] = [];

function defaultGetRowId<T>(row: T, index: number): DataGridRowId {
  if (row && typeof row === 'object' && 'id' in row) {
    const val = (row as Record<string, unknown>).id;
    if (typeof val === 'string' || typeof val === 'number') return val;
  }
  return index;
}

function getCellValue<T>(row: T, index: number, col: DataGridColumn<T>): unknown {
  if (typeof col.accessor === 'function') return col.accessor(row, index);
  if (col.accessor !== undefined && row && typeof row === 'object') {
    return (row as Record<string, unknown>)[col.accessor as string];
  }
  if (row && typeof row === 'object' && col.id in row) {
    return (row as Record<string, unknown>)[col.id];
  }
  return undefined;
}

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

function toCssSize(v: number | string | undefined): string | undefined {
  if (v === undefined) return undefined;
  return typeof v === 'number' ? `${v}px` : v;
}

function resolveNumericWidth<T>(col: DataGridColumn<T>, resized?: number): number {
  if (resized !== undefined) return resized;
  if (typeof col.width === 'number') return col.width;
  if (typeof col.minWidth === 'number') return col.minWidth;
  return 150;
}

function computeAggregate<T>(rows: T[], col: DataGridColumn<T>): unknown {
  if (!col.aggregate) return undefined;
  if (typeof col.aggregate === 'function') return col.aggregate(rows);
  if (col.aggregate === 'count') return rows.length;
  const nums = rows
    .map((r, i) => Number(getCellValue(r, i, col)))
    .filter((n) => !Number.isNaN(n));
  if (nums.length === 0) return 0;
  if (col.aggregate === 'sum') return nums.reduce((a, b) => a + b, 0);
  if (col.aggregate === 'avg') return nums.reduce((a, b) => a + b, 0) / nums.length;
  if (col.aggregate === 'min') return Math.min(...nums);
  if (col.aggregate === 'max') return Math.max(...nums);
  return undefined;
}

function buildGridTemplate<T>(
  columns: DataGridColumn<T>[],
  hasSelection: boolean,
  hasDetail: boolean,
  columnWidths: Record<string, number>,
): string {
  const cols = columns.map((c) => {
    const resized = columnWidths[c.id];
    if (resized !== undefined) return `${resized}px`;
    if (c.width !== undefined) return toCssSize(c.width)!;
    const min = toCssSize(c.minWidth) ?? '120px';
    const max = toCssSize(c.maxWidth) ?? '1fr';
    return `minmax(${min}, ${max})`;
  });
  const prefix: string[] = [];
  if (hasDetail) prefix.push('40px');
  if (hasSelection) prefix.push('48px');
  return [...prefix, ...cols].join(' ');
}

function escapeCsvCell(val: unknown): string {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function resolveGroupKey<T>(
  row: T,
  index: number,
  selector: DataGridGroupBy<T>,
  columns: DataGridColumn<T>[],
): string {
  let raw: unknown;
  if (typeof selector === 'function') {
    raw = selector(row);
  } else {
    const col = columns.find((c) => c.id === selector);
    raw = col ? getCellValue(row, index, col) : (row as Record<string, unknown>)[selector];
  }
  return raw === null || raw === undefined || raw === '' ? 'Ungrouped' : String(raw);
}

function DataGridInner<T = Record<string, unknown>>(
  {
    rows: rowsProp,
    columns,
    getRowId = defaultGetRowId,
    dataSource,
    sortMode = 'single',
    sortingMode: sortingModeProp,
    sortModel: sortModelProp,
    defaultSortModel = [],
    onSortModelChange,
    selectionMode = 'none',
    selectedRowIds: selectedIdsProp,
    defaultSelectedRowIds = [],
    onSelectedRowIdsChange,
    selectOnRowClick = false,
    isRowSelectable,
    resizable = false,
    columnWidths: columnWidthsProp,
    onColumnWidthsChange,
    columnVisibility: columnVisibilityProp,
    defaultColumnVisibility = {},
    onColumnVisibilityChange,
    showColumnMenu = false,
    virtualized = false,
    rowHeight: rowHeightProp,
    overscan = 6,
    estimateRowHeight,
    height,
    maxHeight,
    onEndReached,
    endReachedThreshold = 120,
    pagination = false,
    paginationMode: paginationModeProp,
    page: pageProp,
    defaultPage = 1,
    onPageChange,
    pageSize: pageSizeProp,
    defaultPageSize = 10,
    onPageSizeChange,
    pageSizeOptions = [10, 25, 50, 100],
    rowCount: rowCountProp,
    groupBy,
    expandedGroupKeys: expandedGroupProp,
    defaultExpandedGroupKeys,
    onExpandedGroupKeysChange,
    defaultExpandAllGroups = true,
    stickyGroupHeaders = false,
    renderGroupHeader,
    showSummaryFooter = false,
    summaryLabel = 'Summary',
    showQuickFilter = false,
    quickFilterValue,
    defaultQuickFilterValue = '',
    onQuickFilterChange,
    quickFilterPlaceholder = 'Search…',
    filterMode: filterModeProp,
    showExport = false,
    exportFilename = 'datagrid-export.csv',
    showDensityToggle = false,
    renderRowDetail,
    expandedRowIds: expandedRowIdsProp,
    defaultExpandedRowIds = [],
    onExpandedRowIdsChange,
    loading: loadingProp,
    loadingRows = 5,
    error: errorProp,
    onRetry,
    isFiltered = false,
    emptyText = 'No rows available',
    noResultsText = 'No matching results',
    slots,
    dense = false,
    striped = false,
    onRowClick,
    className,
    style,
    'aria-label': ariaLabel = 'Data grid',
    ...rest
  }: DataGridProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const [denseState, setDenseState] = useState(dense);
  useEffect(() => { setDenseState(dense); }, [dense]);
  const isDense = showDensityToggle ? denseState : dense;

  const rowHeight = rowHeightProp ?? (isDense ? 40 : 52);
  const hasSelection = selectionMode !== 'none';
  const hasDetail = !!renderRowDetail;
  const sortingMode = sortingModeProp ?? (dataSource ? 'server' : 'client');
  const paginationMode = paginationModeProp ?? (dataSource ? 'server' : 'client');
  const filterMode = filterModeProp ?? (dataSource ? 'server' : 'client');

  const [quickFilter, setQuickFilter] = useControllableState<string>({
    value: quickFilterValue,
    defaultValue: defaultQuickFilterValue,
    onChange: onQuickFilterChange,
  });
  const [expandedDetailIds, setExpandedDetailIds] = useControllableState<DataGridRowId[]>({
    value: expandedRowIdsProp,
    defaultValue: defaultExpandedRowIds,
    onChange: onExpandedRowIdsChange,
  });
  const expandedDetailSet = useMemo(() => new Set(expandedDetailIds), [expandedDetailIds]);
  const toggleRowDetail = (id: DataGridRowId) => {
    if (expandedDetailSet.has(id)) setExpandedDetailIds(expandedDetailIds.filter((x) => x !== id));
    else setExpandedDetailIds([...expandedDetailIds, id]);
  };

  const [sortModel, setSortModel] = useControllableState<DataGridSortItem[]>({
    value: sortModelProp,
    defaultValue: defaultSortModel,
    onChange: onSortModelChange,
  });
  const [selectedIds, setSelectedIds] = useControllableState<DataGridRowId[]>({
    value: selectedIdsProp,
    defaultValue: defaultSelectedRowIds,
    onChange: onSelectedRowIdsChange,
  });
  const [page, setPage] = useControllableState<number>({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: onPageChange,
  });
  const [pageSize, setPageSize] = useControllableState<number>({
    value: pageSizeProp,
    defaultValue: defaultPageSize,
    onChange: onPageSizeChange,
  });
  const [columnWidths, setColumnWidths] = useControllableState<Record<string, number>>({
    value: columnWidthsProp,
    defaultValue: {},
    onChange: onColumnWidthsChange,
  });
  const [columnVisibility, setColumnVisibility] = useControllableState<Record<string, boolean>>({
    value: columnVisibilityProp,
    defaultValue: defaultColumnVisibility,
    onChange: onColumnVisibilityChange,
  });

  // Column menu popover state
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const colMenuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!colMenuOpen) return;
    const onDocClick = (e: globalThis.MouseEvent) => {
      if (!colMenuRef.current?.contains(e.target as Node)) setColMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [colMenuOpen]);

  // DataSource state (root + lazy nested groups)
  const [dsRows, setDsRows] = useState<T[]>([]);
  const [dsGroups, setDsGroups] = useState<DataGridGroupNode[] | undefined>(undefined);
  const [dsRowCount, setDsRowCount] = useState<number | undefined>(undefined);
  const [dsLoading, setDsLoading] = useState(false);
  const [dsError, setDsError] = useState<ReactNode | false>(false);
  const [dsGroupCache, setDsGroupCache] = useState<Record<string, DataGridDataSourceResult<T>>>({});
  const [dsGroupLoading, setDsGroupLoading] = useState<Record<string, boolean>>({});
  const [dsGroupError, setDsGroupError] = useState<Record<string, string>>({});
  const [dsRetryTick, setDsRetryTick] = useState(0);
  const reqSeqRef = useRef(0);

  const columnWidthsRef = useRef(columnWidths);
  columnWidthsRef.current = columnWidths;
  const resizeCleanupRef = useRef<(() => void) | null>(null);
  useEffect(() => () => { resizeCleanupRef.current?.(); }, []);

  const dataSourceRef = useRef(dataSource);
  dataSourceRef.current = dataSource;

  useEffect(() => {
    if (!dataSourceRef.current) return;
    const seq = ++reqSeqRef.current;
    setDsLoading(true);
    setDsError(false);
    dataSourceRef.current
      .fetchRows({ page, pageSize, sortModel, quickFilter: quickFilter || undefined })
      .then((res) => {
        if (seq !== reqSeqRef.current) return;
        setDsRows(res.rows);
        setDsGroups(res.groups);
        setDsRowCount(res.rowCount);
        setDsGroupCache({});
        setDsLoading(false);
      })
      .catch((err: unknown) => {
        if (seq !== reqSeqRef.current) return;
        setDsError(err instanceof Error ? err.message : 'Failed to load data');
        setDsLoading(false);
      });
  }, [dataSource, page, pageSize, sortModel, quickFilter, dsRetryTick]);

  const rows = rowsProp ?? (dataSource ? dsRows : (EMPTY_ROWS as T[]));
  const loading = loadingProp ?? dsLoading;
  const error = errorProp ?? dsError;
  const rowCount = rowCountProp ?? dsRowCount;

  // Group expansion state
  const [collapsedSet, setCollapsedSet] = useState<Set<string>>(() => new Set());
  const isGroupExpandedControlled = expandedGroupProp !== undefined;
  const [expandedGroupList, setExpandedGroupList] = useControllableState<string[]>({
    value: expandedGroupProp,
    defaultValue: defaultExpandedGroupKeys ?? [],
    onChange: onExpandedGroupKeysChange,
  });

  const isLazyServerGrouping = !!dataSource?.fetchGroupChildren && !!dsGroups?.length;

  const toggleGroup = useCallback(
    (pathKey: string, groupPath: string[], allGroupKeys: string[]) => {
      const willExpand = isLazyServerGrouping || isGroupExpandedControlled || defaultExpandedGroupKeys !== undefined || !defaultExpandAllGroups
        ? !expandedGroupList.includes(pathKey)
        : collapsedSet.has(pathKey);

      if (willExpand && isLazyServerGrouping && dataSourceRef.current?.fetchGroupChildren && !dsGroupCache[pathKey] && !dsGroupLoading[pathKey]) {
        setDsGroupLoading((prev) => ({ ...prev, [pathKey]: true }));
        setDsGroupError((prev) => {
          if (!(pathKey in prev)) return prev;
          const next = { ...prev };
          delete next[pathKey];
          return next;
        });
        dataSourceRef.current
          .fetchGroupChildren({ page, pageSize, sortModel, groupPath })
          .then((res) => {
            setDsGroupCache((prev) => ({ ...prev, [pathKey]: res }));
            setDsGroupLoading((prev) => ({ ...prev, [pathKey]: false }));
          })
          .catch((err: unknown) => {
            setDsGroupError((prev) => ({
              ...prev,
              [pathKey]: err instanceof Error ? err.message : 'Failed to load group',
            }));
            setDsGroupLoading((prev) => ({ ...prev, [pathKey]: false }));
          });
      }

      if (isLazyServerGrouping || isGroupExpandedControlled || defaultExpandedGroupKeys !== undefined || !defaultExpandAllGroups) {
        const exists = expandedGroupList.includes(pathKey);
        const next = exists
          ? expandedGroupList.filter((k) => k !== pathKey)
          : [...expandedGroupList, pathKey];
        setExpandedGroupList(next);
        return;
      }

      setCollapsedSet((prev) => {
        const next = new Set(prev);
        if (next.has(pathKey)) next.delete(pathKey);
        else next.add(pathKey);
        onExpandedGroupKeysChange?.(allGroupKeys.filter((k) => !next.has(k)));
        return next;
      });
    },
    [
      isLazyServerGrouping,
      isGroupExpandedControlled,
      defaultExpandedGroupKeys,
      defaultExpandAllGroups,
      expandedGroupList,
      setExpandedGroupList,
      collapsedSet,
      onExpandedGroupKeysChange,
      dsGroupCache,
      dsGroupLoading,
      page,
      pageSize,
      sortModel,
    ],
  );

  // Visible columns (ordered, with pinned left first, unpinned middle, pinned right last when pinning is used)
  const visibleColumns = useMemo(() => {
    const filtered = columns.filter((c) => columnVisibility[c.id] !== false);
    const left = filtered.filter((c) => c.pinned === 'left');
    const center = filtered.filter((c) => !c.pinned);
    const right = filtered.filter((c) => c.pinned === 'right');
    return [...left, ...center, ...right];
  }, [columns, columnVisibility]);

  // Pinned sticky offsets
  const pinnedOffsets = useMemo(() => {
    const leftOffsets: Record<string, number> = {};
    const rightOffsets: Record<string, number> = {};
    let leftAcc = (hasDetail ? 40 : 0) + (hasSelection ? 48 : 0);
    for (const col of visibleColumns) {
      if (col.pinned === 'left') {
        leftOffsets[col.id] = leftAcc;
        leftAcc += resolveNumericWidth(col, columnWidths[col.id]);
      }
    }
    let rightAcc = 0;
    for (let i = visibleColumns.length - 1; i >= 0; i--) {
      const col = visibleColumns[i]!;
      if (col.pinned === 'right') {
        rightOffsets[col.id] = rightAcc;
        rightAcc += resolveNumericWidth(col, columnWidths[col.id]);
      }
    }
    return { leftOffsets, rightOffsets };
  }, [visibleColumns, hasDetail, hasSelection, columnWidths]);

  // 0. Client-side quick filter
  const filteredRows = useMemo(() => {
    const q = quickFilter.trim().toLowerCase();
    if (filterMode !== 'client' || !q) return rows;
    return rows.filter((row, idx) =>
      columns.some((col) => {
        const val = getCellValue(row, idx, col);
        return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
      }),
    );
  }, [rows, columns, quickFilter, filterMode]);

  // 1. Client-side sorting
  const sortedRows = useMemo(() => {
    if (sortingMode !== 'client' || sortMode === 'none' || !sortModel.length) return filteredRows;
    const copy = filteredRows.map((row, index) => ({ row, index }));
    copy.sort((a, b) => {
      for (const s of sortModel) {
        const col = columns.find((c) => c.id === s.id);
        if (!col) continue;
        const cmp = col.sortComparator
          ? col.sortComparator(a.row, b.row)
          : compareValues(getCellValue(a.row, a.index, col), getCellValue(b.row, b.index, col));
        if (cmp !== 0) return s.direction === 'asc' ? cmp : -cmp;
      }
      return 0;
    });
    return copy.map((entry) => entry.row);
  }, [filteredRows, columns, sortModel, sortingMode, sortMode]);

  // 2. N-level Grouping (client-side recursive OR lazy server-side)
  const { displayRows, allGroupKeys } = useMemo(() => {
    if (isLazyServerGrouping && dsGroups) {
      const out: DataGridDisplayRow<T>[] = [];
      const keys: string[] = [];

      const walkServerGroups = (nodes: DataGridGroupNode[], parentPath: string[], depth: number) => {
        for (const node of nodes) {
          const groupPath = [...parentPath, node.key];
          const pathKey = groupPath.join('/');
          keys.push(pathKey);
          const expanded = expandedGroupList.includes(pathKey);
          const cached = dsGroupCache[pathKey];
          out.push({
            type: 'group',
            key: `__group__${pathKey}`,
            groupKey: node.key,
            groupPath,
            depth,
            count: node.count ?? cached?.rows.length ?? 0,
            expanded,
            loading: !!dsGroupLoading[pathKey],
            rows: cached?.rows ?? [],
          });
          if (expanded && cached) {
            if (cached.groups?.length) {
              walkServerGroups(cached.groups, groupPath, depth + 1);
            } else {
              cached.rows.forEach((r, idx) => {
                out.push({
                  type: 'data',
                  key: `${pathKey}__${getRowId(r, idx)}`,
                  row: r,
                  dataIndex: idx,
                  depth: depth + 1,
                });
              });
            }
          }
        }
      };

      walkServerGroups(dsGroups, [], 0);
      return { displayRows: out, allGroupKeys: keys };
    }

    const groupSelectors = groupBy ? (Array.isArray(groupBy) ? groupBy : [groupBy]) : [];
    if (groupSelectors.length === 0) {
      const flat: DataGridDisplayRow<T>[] = sortedRows.map((row, i) => ({
        type: 'data',
        key: getRowId(row, i),
        row,
        dataIndex: i,
        depth: 0,
      }));
      return { displayRows: flat, allGroupKeys: [] as string[] };
    }

    const out: DataGridDisplayRow<T>[] = [];
    const keys: string[] = [];

    const buildGroups = (
      entries: { row: T; dataIndex: number }[],
      level: number,
      parentPath: string[],
    ) => {
      const selector = groupSelectors[level];
      if (!selector) {
        for (const entry of entries) {
          out.push({
            type: 'data',
            key: getRowId(entry.row, entry.dataIndex),
            row: entry.row,
            dataIndex: entry.dataIndex,
            depth: level,
          });
        }
        return;
      }

      const buckets = new Map<string, { row: T; dataIndex: number }[]>();
      for (const entry of entries) {
        const gKey = resolveGroupKey(entry.row, entry.dataIndex, selector, columns);
        const list = buckets.get(gKey);
        if (list) list.push(entry);
        else buckets.set(gKey, [entry]);
      }

      for (const [gKey, bucketEntries] of buckets.entries()) {
        const groupPath = [...parentPath, gKey];
        const pathKey = groupPath.join('/');
        keys.push(pathKey);
        const expanded =
          isGroupExpandedControlled || defaultExpandedGroupKeys !== undefined || !defaultExpandAllGroups
            ? expandedGroupList.includes(pathKey)
            : !collapsedSet.has(pathKey);

        out.push({
          type: 'group',
          key: `__group__${pathKey}`,
          groupKey: gKey,
          groupPath,
          depth: level,
          count: bucketEntries.length,
          expanded,
          rows: bucketEntries.map((e) => e.row),
        });

        if (expanded) {
          buildGroups(bucketEntries, level + 1, groupPath);
        }
      }
    };

    buildGroups(
      sortedRows.map((row, dataIndex) => ({ row, dataIndex })),
      0,
      [],
    );

    return { displayRows: out, allGroupKeys: keys };
  }, [
    isLazyServerGrouping,
    dsGroups,
    dsGroupCache,
    dsGroupLoading,
    groupBy,
    sortedRows,
    columns,
    getRowId,
    isGroupExpandedControlled,
    defaultExpandedGroupKeys,
    defaultExpandAllGroups,
    expandedGroupList,
    collapsedSet,
  ]);

  // 3. Pagination (disabled when virtualized)
  const showPagination = pagination && !virtualized;
  const totalCount = paginationMode === 'server' ? (rowCount ?? rows.length) : displayRows.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);

  const pagedRows = useMemo(() => {
    if (!showPagination || paginationMode === 'server') return displayRows;
    const start = (safePage - 1) * pageSize;
    return displayRows.slice(start, start + pageSize);
  }, [displayRows, showPagination, paginationMode, safePage, pageSize]);

  // 4. Virtualization windowing
  const scrollRef = useRef<HTMLDivElement>(null);
  const endCalledRef = useRef(false);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(400);

  useEffect(() => {
    if (!virtualized || !scrollRef.current) return;
    const el = scrollRef.current;
    const measure = () => {
      if (el.clientHeight > 0) setViewportHeight(el.clientHeight);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [virtualized, height, maxHeight]);

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (virtualized) {
      setScrollTop(el.scrollTop);
      if (el.clientHeight !== viewportHeight && el.clientHeight > 0) {
        setViewportHeight(el.clientHeight);
      }
    }
    if (onEndReached) {
      const remaining = el.scrollHeight - (el.scrollTop + el.clientHeight);
      if (remaining <= endReachedThreshold) {
        if (!endCalledRef.current) {
          endCalledRef.current = true;
          onEndReached();
        }
      } else {
        endCalledRef.current = false;
      }
    }
  };

  const { visibleRows, topSpacer, bottomSpacer, visibleStartIndex } = useMemo(() => {
    if (!virtualized) {
      return { visibleRows: pagedRows, topSpacer: 0, bottomSpacer: 0, visibleStartIndex: 0 };
    }
    const count = pagedRows.length;
    if (count === 0) return { visibleRows: [], topSpacer: 0, bottomSpacer: 0, visibleStartIndex: 0 };

    if (estimateRowHeight) {
      let offset = 0;
      let startIdx = 0;
      let endIdx = count;
      let top = 0;
      let total = 0;
      const heights = pagedRows.map((item, idx) => estimateRowHeight(idx, item));
      for (let i = 0; i < count; i++) {
        const h = heights[i]!;
        if (offset + h < scrollTop) startIdx = i + 1;
        if (offset < scrollTop + viewportHeight) endIdx = i + 1;
        offset += h;
      }
      total = offset;
      const s = Math.max(0, startIdx - overscan);
      const e = Math.min(count, endIdx + overscan);
      for (let i = 0; i < s; i++) top += heights[i]!;
      let renderedHeight = 0;
      for (let i = s; i < e; i++) renderedHeight += heights[i]!;
      return {
        visibleRows: pagedRows.slice(s, e),
        topSpacer: top,
        bottomSpacer: Math.max(0, total - top - renderedHeight),
        visibleStartIndex: s,
      };
    }

    const startIdx = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
    const visibleCount = Math.ceil(viewportHeight / rowHeight) + overscan * 2;
    const endIdx = Math.min(count, startIdx + visibleCount);
    return {
      visibleRows: pagedRows.slice(startIdx, endIdx),
      topSpacer: startIdx * rowHeight,
      bottomSpacer: Math.max(0, (count - endIdx) * rowHeight),
      visibleStartIndex: startIdx,
    };
  }, [virtualized, pagedRows, scrollTop, viewportHeight, rowHeight, overscan, estimateRowHeight]);

  // 5. Selection helpers
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectableDataRows = useMemo(
    () =>
      pagedRows.filter(
        (item): item is Extract<DataGridDisplayRow<T>, { type: 'data' }> =>
          item.type === 'data' && (!isRowSelectable || isRowSelectable(item.row)),
      ),
    [pagedRows, isRowSelectable],
  );
  const allVisibleSelected =
    selectableDataRows.length > 0 && selectableDataRows.every((r) => selectedSet.has(r.key));
  const someVisibleSelected =
    !allVisibleSelected && selectableDataRows.some((r) => selectedSet.has(r.key));

  const toggleSelectAll = () => {
    if (selectionMode !== 'multiple') return;
    const visibleKeys = selectableDataRows.map((r) => r.key);
    if (allVisibleSelected) {
      const visibleKeySet = new Set(visibleKeys);
      setSelectedIds(selectedIds.filter((id) => !visibleKeySet.has(id)));
    } else {
      const next = new Set(selectedIds);
      for (const k of visibleKeys) next.add(k);
      setSelectedIds(Array.from(next));
    }
  };

  const toggleRowSelection = (id: DataGridRowId, row: T) => {
    if (!hasSelection) return;
    if (isRowSelectable && !isRowSelectable(row)) return;
    if (selectionMode === 'single') {
      setSelectedIds(selectedSet.has(id) ? [] : [id]);
      return;
    }
    if (selectedSet.has(id)) setSelectedIds(selectedIds.filter((x) => x !== id));
    else setSelectedIds([...selectedIds, id]);
  };

  // 6. Sorting click handler
  const handleHeaderSort = (col: DataGridColumn<T>, shiftKey: boolean) => {
    if (sortMode === 'none' || col.sortable === false) return;
    const existing = sortModel.find((s) => s.id === col.id);
    const nextDir: DataGridSortDirection | null = !existing
      ? 'asc'
      : existing.direction === 'asc'
        ? 'desc'
        : null;

    if (sortMode === 'multiple' && shiftKey) {
      if (nextDir === null) setSortModel(sortModel.filter((s) => s.id !== col.id));
      else if (existing) setSortModel(sortModel.map((s) => (s.id === col.id ? { ...s, direction: nextDir } : s)));
      else setSortModel([...sortModel, { id: col.id, direction: nextDir }]);
      return;
    }

    setSortModel(nextDir ? [{ id: col.id, direction: nextDir }] : []);
  };

  // 7. Column resize drag handler
  const startColumnResize = (e: MouseEvent<HTMLSpanElement>, col: DataGridColumn<T>) => {
    e.stopPropagation();
    e.preventDefault();
    resizeCleanupRef.current?.();
    const headerCell = e.currentTarget.parentElement;
    const startWidth = headerCell ? headerCell.getBoundingClientRect().width : resolveNumericWidth(col, columnWidthsRef.current[col.id]);
    const startX = e.clientX;
    const minW = typeof col.minWidth === 'number' ? col.minWidth : 60;
    const maxW = typeof col.maxWidth === 'number' ? col.maxWidth : 800;

    const onMove = (moveEvent: globalThis.MouseEvent) => {
      const delta = moveEvent.clientX - startX;
      const nextWidth = Math.min(maxW, Math.max(minW, Math.round(startWidth + delta)));
      setColumnWidths({ ...columnWidthsRef.current, [col.id]: nextWidth });
    };
    const cleanup = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', cleanup);
      if (resizeCleanupRef.current === cleanup) resizeCleanupRef.current = null;
    };
    resizeCleanupRef.current = cleanup;
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', cleanup);
  };

  const gridTemplate = useMemo(
    () => buildGridTemplate(visibleColumns, hasSelection, hasDetail, columnWidths),
    [visibleColumns, hasSelection, hasDetail, columnWidths],
  );

  const effectiveFiltered = isFiltered || quickFilter.trim().length > 0;
  const hasDataItems = sortedRows.length > 0 || (isLazyServerGrouping && !!dsGroups?.length);
  const showInitialSkeleton = loading && !hasDataItems && !error;
  const showError = !!error;
  const showEmpty = !loading && !error && !hasDataItems && !effectiveFiltered;
  const showNoResults = !loading && !error && !hasDataItems && effectiveFiltered;

  const rangeStart = totalCount === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const rangeEnd = Math.min(totalCount, safePage * pageSize);

  const handleRetry = () => {
    if (dataSource) setDsRetryTick((t) => t + 1);
    onRetry?.();
  };

  const handleExportCsv = () => {
    const headerLine = visibleColumns
      .map((c) => escapeCsvCell(typeof c.header === 'string' ? c.header : c.id))
      .join(',');
    const bodyLines = sortedRows.map((row, idx) =>
      visibleColumns.map((c) => escapeCsvCell(getCellValue(row, idx, c))).join(','),
    );
    const csv = [headerLine, ...bodyLines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportFilename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hasToolbar = !!(slots?.toolbar || showQuickFilter || showColumnMenu || showExport || showDensityToggle);

  return (
    <div
      ref={ref}
      className={cx('tk-datagrid', isDense && 'tk-datagrid--dense', striped && 'tk-datagrid--striped', className)}
      style={style}
      {...rest}
    >
      {hasToolbar ? (
        <div className="tk-datagrid__toolbar">
          <div className="tk-datagrid__toolbar-left">
            {slots?.toolbar}
            {showQuickFilter ? (
              <div className="tk-datagrid__search">
                <Icon name="search" size={16} />
                <input
                  type="text"
                  aria-label={quickFilterPlaceholder}
                  placeholder={quickFilterPlaceholder}
                  value={quickFilter}
                  onChange={(e) => {
                    setQuickFilter(e.target.value);
                    setPage(1);
                  }}
                />
                {quickFilter ? (
                  <button
                    type="button"
                    className="tk-datagrid__search-clear"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuickFilter('');
                      setPage(1);
                    }}
                  >
                    <Icon name="close" size={14} />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
          <div className="tk-datagrid__toolbar-right">
            {showDensityToggle ? (
              <Button
                size="sm"
                variant="text"
                onClick={() => setDenseState((d) => !d)}
              >
                {isDense ? 'Comfortable' : 'Compact'}
              </Button>
            ) : null}
            {showExport ? (
              <Button
                size="sm"
                variant="outlined"
                startIcon={<Icon name="download" size={16} />}
                onClick={handleExportCsv}
              >
                Export CSV
              </Button>
            ) : null}
            {showColumnMenu ? (
              <div ref={colMenuRef} className="tk-datagrid__colmenu-wrap">
                <Button
                  size="sm"
                  variant="outlined"
                  startIcon={<Icon name="settings" size={16} />}
                  onClick={() => setColMenuOpen((v) => !v)}
                  aria-expanded={colMenuOpen}
                >
                  Columns
                </Button>
                {colMenuOpen ? (
                  <div className="tk-datagrid__colmenu" role="menu" aria-label="Column visibility">
                    {columns.map((col) => {
                      const visible = columnVisibility[col.id] !== false;
                      return (
                        <label key={col.id} className="tk-datagrid__colmenu-item">
                          <Checkbox
                            checked={visible}
                            disabled={col.hideable === false}
                            onChange={(e) =>
                              setColumnVisibility({ ...columnVisibility, [col.id]: e.target.checked })
                            }
                            label={col.header}
                          />
                        </label>
                      );
                    })}
                    <div className="tk-datagrid__colmenu-actions">
                      <Button size="sm" variant="text" onClick={() => setColumnVisibility({})}>
                        Show all
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <div
        ref={scrollRef}
        role="grid"
        aria-label={ariaLabel}
        aria-rowcount={totalCount}
        aria-colcount={visibleColumns.length + (hasSelection ? 1 : 0) + (hasDetail ? 1 : 0)}
        aria-busy={loading || undefined}
        className="tk-datagrid__scroll"
        style={{ height: toCssSize(height), maxHeight: toCssSize(maxHeight) } as CSSProperties}
        onScroll={handleScroll}
      >
        {/* Sticky Header */}
        <div role="rowgroup" className="tk-datagrid__thead">
          <div role="row" className="tk-datagrid__row tk-datagrid__row--header" style={{ gridTemplateColumns: gridTemplate }}>
            {hasDetail ? (
              <div
                role="columnheader"
                className="tk-datagrid__cell tk-datagrid__cell--detail tk-datagrid__cell--pinned-left"
                style={{ left: 0 }}
              />
            ) : null}
            {hasSelection ? (
              <div
                role="columnheader"
                className="tk-datagrid__cell tk-datagrid__cell--checkbox tk-datagrid__cell--pinned-left"
                style={{ left: hasDetail ? 40 : 0 }}
              >
                {selectionMode === 'multiple' ? (
                  <Checkbox
                    aria-label="Select all rows"
                    checked={allVisibleSelected}
                    indeterminate={someVisibleSelected}
                    onChange={toggleSelectAll}
                  />
                ) : null}
              </div>
            ) : null}
            {visibleColumns.map((col) => {
              const sortIdx = sortModel.findIndex((s) => s.id === col.id);
              const sortItem = sortIdx >= 0 ? sortModel[sortIdx] : undefined;
              const canSort = sortMode !== 'none' && col.sortable !== false;
              const canResize = col.resizable ?? resizable;
              const pinStyle: CSSProperties | undefined =
                col.pinned === 'left'
                  ? { left: `${pinnedOffsets.leftOffsets[col.id]}px` }
                  : col.pinned === 'right'
                    ? { right: `${pinnedOffsets.rightOffsets[col.id]}px` }
                    : undefined;
              return (
                <div
                  key={col.id}
                  role="columnheader"
                  aria-sort={
                    sortItem ? (sortItem.direction === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                  className={cx(
                    'tk-datagrid__cell',
                    'tk-datagrid__cell--header',
                    `tk-datagrid__cell--${col.align ?? 'start'}`,
                    canSort && 'tk-datagrid__cell--sortable',
                    col.pinned === 'left' && 'tk-datagrid__cell--pinned-left',
                    col.pinned === 'right' && 'tk-datagrid__cell--pinned-right',
                  )}
                  style={pinStyle}
                  onClick={canSort ? (e) => handleHeaderSort(col, e.shiftKey) : undefined}
                >
                  <span className="tk-datagrid__header-text">
                    {col.renderHeader
                      ? col.renderHeader(col)
                      : slots?.headerCell
                        ? slots.headerCell(col)
                        : col.header}
                  </span>
                  {canSort ? (
                    <span className={cx('tk-datagrid__sort', sortItem && 'tk-datagrid__sort--active')} aria-hidden="true">
                      <Icon
                        name={sortItem?.direction === 'desc' ? 'expand-more' : 'expand-less'}
                        size={16}
                      />
                      {sortMode === 'multiple' && sortModel.length > 1 && sortItem ? (
                        <span className="tk-datagrid__sort-order">{sortIdx + 1}</span>
                      ) : null}
                    </span>
                  ) : null}
                  {canResize ? (
                    <span
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={`Resize ${typeof col.header === 'string' ? col.header : col.id} column`}
                      className="tk-datagrid__resizer"
                      onClick={(e) => e.stopPropagation()}
                      onMouseDown={(e) => startColumnResize(e, col)}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
          {loading ? (
            <div className="tk-datagrid__progress">
              <ProgressBar indeterminate size="sm" label="Loading data" />
            </div>
          ) : null}
        </div>

        {/* Body */}
        <div role="rowgroup" className="tk-datagrid__tbody">
          {showInitialSkeleton ? (
            slots?.loading ?? (
              Array.from({ length: loadingRows }, (_, i) => (
                <div
                  key={`sk-${i}`}
                  className="tk-datagrid__row tk-datagrid__row--skeleton"
                  style={{ gridTemplateColumns: gridTemplate, height: `${rowHeight}px` }}
                >
                  {hasSelection ? (
                    <div className="tk-datagrid__cell tk-datagrid__cell--checkbox">
                      <Skeleton variant="rounded" width={18} height={18} />
                    </div>
                  ) : null}
                  {visibleColumns.map((col) => (
                    <div key={col.id} className="tk-datagrid__cell">
                      <Skeleton variant="text" width="75%" />
                    </div>
                  ))}
                </div>
              ))
            )
          ) : showError ? (
            slots?.error ?? (
              <div className="tk-datagrid__state tk-datagrid__state--error" role="alert">
                <Icon name="error" size={32} />
                <div className="tk-datagrid__state-title">
                  {typeof error === 'boolean' ? 'Failed to load data' : error}
                </div>
                {(onRetry || dataSource) ? (
                  <Button size="sm" variant="tonal" onClick={handleRetry}>Retry</Button>
                ) : null}
              </div>
            )
          ) : showEmpty ? (
            slots?.empty ?? (
              <div className="tk-datagrid__state">
                <Icon name="folder" size={32} />
                <div className="tk-datagrid__state-title">{emptyText}</div>
              </div>
            )
          ) : showNoResults ? (
            slots?.noResults ?? (
              <div className="tk-datagrid__state">
                <Icon name="search" size={32} />
                <div className="tk-datagrid__state-title">{noResultsText}</div>
              </div>
            )
          ) : (
            <>
              {topSpacer > 0 ? <div style={{ height: `${topSpacer}px` }} aria-hidden="true" /> : null}
              {visibleRows.map((item, visibleIdx) => {
                const ariaRowIndex = (showPagination && paginationMode === 'client' ? (safePage - 1) * pageSize : 0) + visibleStartIndex + visibleIdx + 1;
                if (item.type === 'group') {
                  const groupSlot = renderGroupHeader ?? slots?.groupHeader;
                  const pathKey = item.groupPath.join('/');
                  const groupErr = dsGroupError[pathKey];
                  return (
                    <div
                      key={item.key}
                      role="row"
                      aria-rowindex={ariaRowIndex}
                      aria-expanded={item.expanded}
                      className={cx('tk-datagrid__row tk-datagrid__row--group', stickyGroupHeaders && 'tk-datagrid__row--group-sticky')}
                      style={{ minHeight: `${rowHeight}px` }}
                      onClick={() => toggleGroup(pathKey, item.groupPath, allGroupKeys)}
                    >
                      <button
                        type="button"
                        className="tk-datagrid__group-btn"
                        style={{ paddingInlineStart: `${16 + item.depth * 20}px` }}
                        aria-label={`${item.expanded ? 'Collapse' : 'Expand'} group ${item.groupKey}`}
                      >
                        <Icon
                          name="chevron-right"
                          size={18}
                          className={cx('tk-datagrid__group-chevron', item.expanded && 'tk-datagrid__group-chevron--open')}
                        />
                        {groupSlot ? (
                          groupSlot({
                            groupKey: item.groupKey,
                            groupPath: item.groupPath,
                            depth: item.depth,
                            count: item.count,
                            expanded: item.expanded,
                            loading: item.loading,
                            rows: item.rows,
                          })
                        ) : (
                          <>
                            <span className="tk-datagrid__group-title">{item.groupKey}</span>
                            {item.loading ? (
                              <span className="tk-datagrid__group-loading">Loading…</span>
                            ) : groupErr ? (
                              <span className="tk-datagrid__group-error">{groupErr} — click to retry</span>
                            ) : (
                              <span className="tk-datagrid__group-count">{item.count}</span>
                            )}
                          </>
                        )}
                      </button>
                    </div>
                  );
                }

                const isSelected = selectedSet.has(item.key);
                const isDetailOpen = hasDetail && expandedDetailSet.has(item.key);
                const selectable = !isRowSelectable || isRowSelectable(item.row);
                return (
                  <div key={String(item.key)} className="tk-datagrid__row-wrap">
                    <div
                      role="row"
                      aria-rowindex={ariaRowIndex}
                      aria-selected={hasSelection ? isSelected : undefined}
                      aria-expanded={hasDetail ? isDetailOpen : undefined}
                      className={cx(
                        'tk-datagrid__row',
                        isSelected && 'tk-datagrid__row--selected',
                        (selectOnRowClick || onRowClick) && 'tk-datagrid__row--clickable',
                      )}
                      style={{ gridTemplateColumns: gridTemplate, minHeight: `${rowHeight}px` }}
                      onClick={(e) => {
                        if (selectOnRowClick && hasSelection && selectable) {
                          toggleRowSelection(item.key, item.row);
                        }
                        onRowClick?.(item.row, item.dataIndex, e);
                      }}
                    >
                      {hasDetail ? (
                        <div
                          role="gridcell"
                          className="tk-datagrid__cell tk-datagrid__cell--detail tk-datagrid__cell--pinned-left"
                          style={{ left: 0 }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="tk-datagrid__detail-btn"
                            aria-label={isDetailOpen ? 'Collapse row details' : 'Expand row details'}
                            aria-expanded={isDetailOpen}
                            onClick={() => toggleRowDetail(item.key)}
                          >
                            <Icon
                              name="chevron-right"
                              size={18}
                              className={cx('tk-datagrid__group-chevron', isDetailOpen && 'tk-datagrid__group-chevron--open')}
                            />
                          </button>
                        </div>
                      ) : null}
                      {hasSelection ? (
                        <div
                          role="gridcell"
                          className="tk-datagrid__cell tk-datagrid__cell--checkbox tk-datagrid__cell--pinned-left"
                          style={{ left: hasDetail ? 40 : 0 }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Checkbox
                            aria-label={`Select row ${item.dataIndex + 1}`}
                            checked={isSelected}
                            disabled={!selectable}
                            onChange={() => toggleRowSelection(item.key, item.row)}
                          />
                        </div>
                      ) : null}
                      {visibleColumns.map((col, colIdx) => {
                        const val = getCellValue(item.row, item.dataIndex, col);
                        const cellCtx: DataGridCellContext<T> = {
                          value: val,
                          row: item.row,
                          index: item.dataIndex,
                          column: col,
                        };
                        const pinStyle: CSSProperties = {};
                        if (col.pinned === 'left') pinStyle.left = `${pinnedOffsets.leftOffsets[col.id]}px`;
                        else if (col.pinned === 'right') pinStyle.right = `${pinnedOffsets.rightOffsets[col.id]}px`;
                        if (colIdx === 0 && item.depth > 0) {
                          pinStyle.paddingInlineStart = `${16 + item.depth * 16}px`;
                        }
                        return (
                          <div
                            key={col.id}
                            role="gridcell"
                            className={cx(
                              'tk-datagrid__cell',
                              `tk-datagrid__cell--${col.align ?? 'start'}`,
                              col.pinned === 'left' && 'tk-datagrid__cell--pinned-left',
                              col.pinned === 'right' && 'tk-datagrid__cell--pinned-right',
                            )}
                            style={pinStyle}
                          >
                            {col.renderCell
                              ? col.renderCell(cellCtx)
                              : slots?.cell
                                ? slots.cell(cellCtx)
                                : (val as ReactNode)}
                          </div>
                        );
                      })}
                    </div>
                    {isDetailOpen ? (
                      <div className="tk-datagrid__detail">
                        {renderRowDetail!(item.row)}
                      </div>
                    ) : null}
                  </div>
                );
              })}
              {bottomSpacer > 0 ? <div style={{ height: `${bottomSpacer}px` }} aria-hidden="true" /> : null}
            </>
          )}

          {/* Summary / Aggregation Footer Row */}
          {showSummaryFooter && !showInitialSkeleton && !showError && sortedRows.length > 0 ? (
            slots?.summaryRow ?? (
              <div
                role="row"
                className="tk-datagrid__row tk-datagrid__row--summary"
                style={{ gridTemplateColumns: gridTemplate, minHeight: `${rowHeight}px` }}
              >
                {hasDetail ? (
                  <div className="tk-datagrid__cell tk-datagrid__cell--detail tk-datagrid__cell--pinned-left" style={{ left: 0 }} />
                ) : null}
                {hasSelection ? (
                  <div className="tk-datagrid__cell tk-datagrid__cell--checkbox tk-datagrid__cell--pinned-left" style={{ left: hasDetail ? 40 : 0 }} />
                ) : null}
                {visibleColumns.map((col, colIdx) => {
                  const aggVal = computeAggregate(sortedRows, col);
                  const pinStyle: CSSProperties | undefined =
                    col.pinned === 'left'
                      ? { left: `${pinnedOffsets.leftOffsets[col.id]}px` }
                      : col.pinned === 'right'
                        ? { right: `${pinnedOffsets.rightOffsets[col.id]}px` }
                        : undefined;
                  return (
                    <div
                      key={col.id}
                      role="gridcell"
                      className={cx(
                        'tk-datagrid__cell',
                        `tk-datagrid__cell--${col.align ?? 'start'}`,
                        col.pinned === 'left' && 'tk-datagrid__cell--pinned-left',
                        col.pinned === 'right' && 'tk-datagrid__cell--pinned-right',
                      )}
                      style={pinStyle}
                    >
                      {col.aggregate
                        ? col.renderSummary
                          ? col.renderSummary({ value: aggVal, rows: sortedRows, column: col })
                          : (aggVal as ReactNode)
                        : colIdx === 0
                          ? summaryLabel
                          : null}
                    </div>
                  );
                })}
              </div>
            )
          ) : null}
        </div>
      </div>

      {/* Footer / Pagination */}
      {slots?.footer ? (
        <div className="tk-datagrid__footer">{slots.footer}</div>
      ) : showPagination ? (
        <div className="tk-datagrid__footer">
          {hasSelection && selectedIds.length > 0 ? (
            <span className="tk-datagrid__selected-count">{selectedIds.length} selected</span>
          ) : (
            <span />
          )}
          <div className="tk-datagrid__pagination">
            <label className="tk-datagrid__pagesize">
              <span>Rows per page:</span>
              <select
                aria-label="Rows per page"
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </label>
            <span className="tk-datagrid__range">
              {totalCount === 0 ? '0 of 0' : `${rangeStart}–${rangeEnd} of ${totalCount}`}
            </span>
            <div className="tk-datagrid__page-btns">
              <button
                type="button"
                className="tk-datagrid__page-btn"
                aria-label="Previous page"
                disabled={safePage <= 1}
                onClick={() => setPage(safePage - 1)}
              >
                <Icon name="chevron-left" size={20} />
              </button>
              <button
                type="button"
                className="tk-datagrid__page-btn"
                aria-label="Next page"
                disabled={safePage >= totalPages}
                onClick={() => setPage(safePage + 1)}
              >
                <Icon name="chevron-right" size={20} />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Material Design 3 Data Grid with typed columns, sorting, selection, pagination, virtualization, API dataSource, column operations, and n-level row grouping & aggregation. */
export const DataGrid = forwardRef(DataGridInner) as <T = Record<string, unknown>>(
  props: DataGridProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement | null;
