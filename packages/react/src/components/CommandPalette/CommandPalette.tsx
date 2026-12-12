import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { usePresence } from '../../hooks/usePresence';
import { useScrollLock } from '../../hooks/useScrollLock';
import { cx } from '../../utils/cx';
import { Portal } from '../../utils/Portal';
import { mergeRefs } from '../../utils/refs';
import { Icon } from '../Icon/Icon';

export interface CommandItem<T = unknown> {
  /** Unique identifier for this command. */
  id: string;
  /** Primary command label. */
  label: string;
  /** Secondary supporting text (e.g. workflow path or hint). */
  description?: ReactNode;
  /** Category / section heading. */
  group?: string;
  /** Leading icon. */
  icon?: ReactNode;
  /** Displayed keyboard shortcut (e.g. `'⌘K'` or `['⌘', 'Shift', 'P']`). */
  shortcut?: string | string[];
  /** Extra search terms matched during filtering. */
  keywords?: string[];
  /** Optional link target navigated on selection. */
  href?: string;
  /** Disables selection. */
  disabled?: boolean;
  /** Fired when this command is selected. */
  onSelect?: (item: CommandItem<T>) => void;
  /** Nested sub-commands (selecting drills down into this sub-list). */
  children?: CommandItem<T>[];
  /** Optional custom payload. */
  data?: T;
}

export interface CommandPaletteProps<T = unknown>
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'children'> {
  /** Available commands and navigation items. */
  items: CommandItem<T>[];
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state (uncontrolled). Default `false`. */
  defaultOpen?: boolean;
  /** Called when open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Called when a leaf command is executed. */
  onSelect?: (item: CommandItem<T>) => void;
  /** Controlled search query. */
  query?: string;
  /** Called when the search query changes. */
  onQueryChange?: (query: string) => void;
  /**
   * Global keyboard shortcut to toggle the palette (e.g. `'mod+k'`, `'mod+shift+p'`, `'/'`),
   * or `false` to disable the global shortcut. Default `'mod+k'`.
   */
  shortcut?: string | false;
  /** Input placeholder. Default `'Type a command or search…'`. */
  placeholder?: string;
  /** Text shown when no commands match. Default `'No matching commands found.'`. */
  emptyText?: ReactNode;
  /** Close the palette after executing a command. Default `true`. */
  closeOnSelect?: boolean;
  /** Close when clicking the backdrop. Default `true`. */
  closeOnBackdrop?: boolean;
  /** Close when pressing Escape (at root level). Default `true`. */
  closeOnEsc?: boolean;
  /** Show keyboard navigation hints in the footer. Default `true`. */
  showFooter?: boolean;
  /** Optional custom filter predicate. */
  filter?: (item: CommandItem<T>, query: string) => boolean;
  /** Optional trigger element or render function (e.g. a button to open the palette). */
  trigger?: ReactNode | ((ctx: { open: () => void; isOpen: boolean }) => ReactNode);
  /** Panel width. Default `'md'`. */
  size?: 'sm' | 'md' | 'lg';
  /** Accessible label for the dialog. Default `'Command palette'`. */
  'aria-label'?: string;
}

interface ParsedShortcut {
  key: string;
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  shift: boolean;
  alt: boolean;
}

function parseShortcut(spec: string): ParsedShortcut {
  const parts = spec.toLowerCase().split('+').map((p) => p.trim());
  const key = parts[parts.length - 1] ?? 'k';
  return {
    key,
    mod: parts.includes('mod'),
    ctrl: parts.includes('ctrl') || parts.includes('control'),
    meta: parts.includes('meta') || parts.includes('cmd'),
    shift: parts.includes('shift'),
    alt: parts.includes('alt') || parts.includes('option'),
  };
}

function matchesShortcut(e: globalThis.KeyboardEvent, s: ParsedShortcut): boolean {
  if (e.key.toLowerCase() !== s.key) return false;
  const modPressed = e.metaKey || e.ctrlKey;
  if (s.mod && !modPressed) return false;
  if (!s.mod && s.ctrl !== e.ctrlKey) return false;
  if (!s.mod && s.meta !== e.metaKey) return false;
  if (s.shift !== e.shiftKey) return false;
  if (s.alt !== e.altKey) return false;
  return true;
}

function fuzzyScore(text: string, query: string): number {
  const t = text.toLowerCase();
  const q = query.toLowerCase().trim();
  if (!q) return 1;
  if (t.startsWith(q)) return 4;
  if (t.includes(q)) return 3;
  // Subsequence match
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi++;
  }
  return qi === q.length ? 1 : 0;
}

function scoreItem<T>(item: CommandItem<T>, query: string): number {
  const labelScore = fuzzyScore(item.label, query) * 2;
  const descScore = typeof item.description === 'string' ? fuzzyScore(item.description, query) : 0;
  const groupScore = item.group ? fuzzyScore(item.group, query) : 0;
  const kwScore = item.keywords?.reduce((best, kw) => Math.max(best, fuzzyScore(kw, query)), 0) ?? 0;
  return Math.max(labelScore, descScore, groupScore, kwScore);
}

function formatShortcutKeys(shortcut: string | string[]): string[] {
  return Array.isArray(shortcut) ? shortcut : [shortcut];
}

/**
 * VS Code-style Command Palette overlay for quick navigation and workflow execution.
 * Follows Material Design 3 surface, elevation, and focus-management patterns.
 */
function CommandPaletteInner<T = unknown>(
  {
    items,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onSelect,
    query: queryProp,
    onQueryChange,
    shortcut = 'mod+k',
    placeholder = 'Type a command or search…',
    emptyText = 'No matching commands found.',
    closeOnSelect = true,
    closeOnBackdrop = true,
    closeOnEsc = true,
    showFooter = true,
    filter,
    trigger,
    size = 'md',
    className,
    'aria-label': ariaLabel = 'Command palette',
    ...rest
  }: CommandPaletteProps<T>,
  ref: Ref<HTMLDivElement>,
) {
  const [isOpen, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [search, setSearch] = useControllableState<string>({
    value: queryProp,
    defaultValue: '',
    onChange: onQueryChange,
  });
  const [stack, setStack] = useState<CommandItem<T>[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const { mounted, visible } = usePresence(isOpen, 180);
  useFocusTrap(panelRef, isOpen && mounted);
  useScrollLock(isOpen);

  // Reset transient search/drilldown state when closed
  useEffect(() => {
    if (!isOpen) {
      setSearch('');
      setStack([]);
      setActiveIndex(0);
    }
  }, [isOpen, setSearch]);

  // Global keyboard shortcut (default Cmd+K / Ctrl+K)
  useEffect(() => {
    if (!shortcut) return;
    const parsed = parseShortcut(shortcut);
    const handler = (e: globalThis.KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (!matchesShortcut(e, parsed)) return;
      e.preventDefault();
      setOpen(!isOpen);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [shortcut, isOpen, setOpen]);

  const activeItems = stack.length > 0 ? (stack[stack.length - 1]!.children ?? []) : items;

  const filteredItems = useMemo(() => {
    const q = search.trim();
    if (!q) return activeItems;
    if (filter) return activeItems.filter((it) => filter(it, q));
    return activeItems
      .map((it) => ({ item: it, score: scoreItem(it, q) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }, [activeItems, search, filter]);

  // Cluster by group preserving order of first appearance
  const grouped = useMemo(() => {
    const map = new Map<string, CommandItem<T>[]>();
    for (const item of filteredItems) {
      const key = item.group ?? '';
      const list = map.get(key);
      if (list) list.push(item);
      else map.set(key, [item]);
    }
    return Array.from(map.entries());
  }, [filteredItems]);

  const flatItems = useMemo(() => grouped.flatMap(([, list]) => list), [grouped]);

  // Keep activeIndex valid when filtered list changes
  useEffect(() => {
    const firstEnabled = flatItems.findIndex((it) => !it.disabled);
    setActiveIndex(firstEnabled >= 0 ? firstEnabled : 0);
  }, [flatItems]);

  // Scroll highlighted item into view
  useEffect(() => {
    const active = flatItems[activeIndex];
    if (!active || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(`[data-tk-cmd-id="${CSS.escape(active.id)}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, flatItems]);

  const moveHighlight = (delta: number) => {
    if (!flatItems.length) return;
    let next = activeIndex;
    for (let step = 0; step < flatItems.length; step++) {
      next = (next + delta + flatItems.length) % flatItems.length;
      if (!flatItems[next]?.disabled) {
        setActiveIndex(next);
        return;
      }
    }
  };

  const executeItem = (item: CommandItem<T>) => {
    if (item.disabled) return;
    if (item.children?.length) {
      setStack((prev) => [...prev, item]);
      setSearch('');
      setActiveIndex(0);
      inputRef.current?.focus();
      return;
    }
    item.onSelect?.(item);
    onSelect?.(item);
    if (item.href) {
      window.location.assign(item.href);
    }
    if (closeOnSelect) {
      setOpen(false);
    }
  };

  const popLevel = () => {
    setStack((prev) => prev.slice(0, -1));
    setSearch('');
    setActiveIndex(0);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveHighlight(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveHighlight(-1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      const first = flatItems.findIndex((it) => !it.disabled);
      if (first >= 0) setActiveIndex(first);
    } else if (e.key === 'End') {
      e.preventDefault();
      for (let i = flatItems.length - 1; i >= 0; i--) {
        if (!flatItems[i]?.disabled) {
          setActiveIndex(i);
          break;
        }
      }
    } else if (e.key === 'Enter') {
      const target = flatItems[activeIndex];
      if (target && !target.disabled) {
        e.preventDefault();
        executeItem(target);
      }
    } else if (e.key === 'Backspace' && !search && stack.length > 0) {
      e.preventDefault();
      popLevel();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (stack.length > 0) popLevel();
      else if (closeOnEsc) setOpen(false);
    }
  };

  const triggerNode =
    typeof trigger === 'function'
      ? trigger({ open: () => setOpen(true), isOpen })
      : trigger
        ? <span className="tk-cmd-trigger" onClick={() => setOpen(true)}>{trigger}</span>
        : null;

  const activeItem = flatItems[activeIndex];

  return (
    <>
      {triggerNode}
      {mounted ? (
        <Portal>
          <div className={cx('tk-cmd', visible && 'tk-cmd--open')}>
            <div className="tk-cmd__backdrop" aria-hidden="true" />
            <div
              className="tk-cmd__wrap"
              onMouseDown={(e: MouseEvent<HTMLDivElement>) => {
                if (closeOnBackdrop && e.target === e.currentTarget) setOpen(false);
              }}
            >
              <div
                ref={mergeRefs(ref, panelRef)}
                role="dialog"
                aria-modal="true"
                aria-label={ariaLabel}
                tabIndex={-1}
                className={cx('tk-cmd__panel', `tk-cmd__panel--${size}`, className)}
                onKeyDown={handleKeyDown}
                {...rest}
              >
                {stack.length > 0 ? (
                  <div className="tk-cmd__breadcrumbs">
                    <button type="button" className="tk-cmd__back" onClick={popLevel} aria-label="Back to previous level">
                      <Icon name="chevron-left" size={16} />
                    </button>
                    {stack.map((node, i) => (
                      <span key={node.id} className="tk-cmd__crumb">
                        {i > 0 ? <span className="tk-cmd__crumb-sep">/</span> : null}
                        <span>{node.label}</span>
                      </span>
                    ))}
                  </div>
                ) : null}

                <div className="tk-cmd__search">
                  <Icon name="search" size={20} className="tk-cmd__search-icon" />
                  <input
                    ref={inputRef}
                    data-tk-autofocus="true"
                    type="text"
                    role="combobox"
                    aria-expanded="true"
                    aria-controls={listId}
                    aria-activedescendant={activeItem ? `${listId}-${activeItem.id}` : undefined}
                    aria-autocomplete="list"
                    className="tk-cmd__input"
                    placeholder={placeholder}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {search ? (
                    <button
                      type="button"
                      className="tk-cmd__clear"
                      aria-label="Clear search"
                      onClick={() => {
                        setSearch('');
                        inputRef.current?.focus();
                      }}
                    >
                      <Icon name="close" size={18} />
                    </button>
                  ) : null}
                </div>

                <div ref={listRef} id={listId} role="listbox" className="tk-cmd__list">
                  {flatItems.length === 0 ? (
                    <div className="tk-cmd__empty">{emptyText}</div>
                  ) : (
                    grouped.map(([groupName, groupItems]) => (
                      <div key={groupName || '__ungrouped'} className="tk-cmd__group">
                        {groupName ? <div className="tk-cmd__group-label">{groupName}</div> : null}
                        {groupItems.map((item) => {
                          const idx = flatItems.indexOf(item);
                          const isActive = idx === activeIndex && !item.disabled;
                          return (
                            <button
                              key={item.id}
                              id={`${listId}-${item.id}`}
                              data-tk-cmd-id={item.id}
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              aria-disabled={item.disabled || undefined}
                              disabled={item.disabled}
                              className={cx(
                                'tk-cmd__item',
                                isActive && 'tk-cmd__item--active',
                                item.disabled && 'tk-cmd__item--disabled',
                              )}
                              onMouseEnter={() => {
                                if (!item.disabled) setActiveIndex(idx);
                              }}
                              onClick={() => executeItem(item)}
                            >
                              {item.icon ? <span className="tk-cmd__icon">{item.icon}</span> : null}
                              <span className="tk-cmd__text">
                                <span className="tk-cmd__label">{item.label}</span>
                                {item.description ? <span className="tk-cmd__desc">{item.description}</span> : null}
                              </span>
                              {item.shortcut ? (
                                <span className="tk-cmd__keys">
                                  {formatShortcutKeys(item.shortcut).map((k, i) => (
                                    <kbd key={i} className="tk-cmd__kbd">{k}</kbd>
                                  ))}
                                </span>
                              ) : null}
                              {item.children?.length ? (
                                <Icon name="chevron-right" size={18} className="tk-cmd__arrow" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    ))
                  )}
                </div>

                {showFooter ? (
                  <div className="tk-cmd__footer">
                    <span><kbd className="tk-cmd__kbd">↑↓</kbd> Navigate</span>
                    <span><kbd className="tk-cmd__kbd">↵</kbd> Select</span>
                    {stack.length > 0 ? <span><kbd className="tk-cmd__kbd">⌫</kbd> Back</span> : null}
                    <span><kbd className="tk-cmd__kbd">Esc</kbd> {stack.length > 0 ? 'Back' : 'Close'}</span>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </Portal>
      ) : null}
    </>
  );
}

export const CommandPalette = forwardRef(CommandPaletteInner) as <T = unknown>(
  props: CommandPaletteProps<T> & { ref?: Ref<HTMLDivElement> },
) => ReactElement | null;
