import {
  forwardRef,
  useMemo,
  useRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { useControllableState } from '../../hooks/useControllableState';
import { cx } from '../../utils/cx';
import { mergeRefs } from '../../utils/refs';
import { Collapse } from '../Collapse/Collapse';
import { Icon } from '../Icon/Icon';

export interface TreeItem<T = unknown> {
  /** Unique id for selection and expand/collapse state. */
  id: string;
  /** Display label (text or any ReactNode). */
  label: ReactNode;
  /** Custom leading icon. */
  icon?: ReactNode;
  /** Custom icon shown when this node is expanded (e.g. an open folder). */
  expandedIcon?: ReactNode;
  /** Optional trailing badge or metadata (e.g. count, file status). */
  badge?: ReactNode;
  /** Renders an anchor (`<a>`) when the node has no children. */
  href?: string;
  /** Disables selection and toggling for this node. */
  disabled?: boolean;
  /** Nested child nodes (recursive). */
  children?: TreeItem<T>[];
  /** Optional custom payload attached to the node. */
  data?: T;
}

export interface TreeViewProps<T = unknown> extends Omit<HTMLAttributes<HTMLUListElement>, 'onSelect'> {
  /** Hierarchical tree data. */
  items: TreeItem<T>[];
  /** Selected node id (controlled). */
  selectedId?: string;
  /** Initial selected node id (uncontrolled). */
  defaultSelectedId?: string;
  /** Called when a node is selected/clicked. */
  onSelect?: (id: string, item: TreeItem<T>, event: MouseEvent<HTMLElement>) => void;
  /** Expanded node ids (controlled). */
  expandedIds?: string[];
  /** Initial expanded node ids (uncontrolled). */
  defaultExpandedIds?: string[];
  /** Called when expanded nodes change. */
  onExpandedChange?: (expandedIds: string[], item: TreeItem<T>) => void;
  /** Expand all nodes with children initially (when `expandedIds` and `defaultExpandedIds` are omitted). */
  defaultExpandAll?: boolean;
  /** Visual density. `compact` mimics IDE / VS Code file explorer sidebars. Default `'default'`. */
  variant?: 'default' | 'compact';
  /** Show vertical indent guide lines. Default `true`. */
  showLines?: boolean;
  /** Show built-in folder/file icons when an item does not specify `icon`. Default `false`. */
  showDefaultIcons?: boolean;
  /** Indentation per nesting level in px. Default `16`. */
  indent?: number;
  /** Custom expand/collapse indicator icon (rotates 90° when expanded). */
  expandIcon?: ReactNode;
  /** Custom renderer for the node label area. */
  renderLabel?: (
    item: TreeItem<T>,
    state: { expanded: boolean; selected: boolean; depth: number; hasChildren: boolean },
  ) => ReactNode;
  /** Accessible name for the tree (`aria-label`). Default `'Tree view'`. */
  'aria-label'?: string;
}

function collectExpandableIds<T>(items: TreeItem<T>[]): string[] {
  const ids: string[] = [];
  for (const item of items) {
    if (item.children?.length) {
      ids.push(item.id, ...collectExpandableIds(item.children));
    }
  }
  return ids;
}

interface TreeNodeProps<T> {
  item: TreeItem<T>;
  depth: number;
  selectedId?: string;
  expandedSet: Set<string>;
  showLines: boolean;
  showDefaultIcons: boolean;
  indent: number;
  expandIcon?: ReactNode;
  renderLabel?: TreeViewProps<T>['renderLabel'];
  onNodeClick: (item: TreeItem<T>, hasChildren: boolean, event: MouseEvent<HTMLElement>) => void;
  onToggleExpand: (item: TreeItem<T>) => void;
}

function TreeNode<T>({
  item,
  depth,
  selectedId,
  expandedSet,
  showLines,
  showDefaultIcons,
  indent,
  expandIcon,
  renderLabel,
  onNodeClick,
  onToggleExpand,
}: TreeNodeProps<T>) {
  const hasChildren = !!item.children?.length;
  const expanded = hasChildren && expandedSet.has(item.id);
  const selected = item.id === selectedId;
  const Tag = item.href && !hasChildren ? 'a' : 'button';

  const leadingIcon = expanded && item.expandedIcon
    ? item.expandedIcon
    : item.icon ?? (showDefaultIcons ? <Icon name={hasChildren ? 'folder' : 'file'} size={18} /> : null);

  const labelNode = renderLabel
    ? renderLabel(item, { expanded, selected, depth, hasChildren })
    : item.label;

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (item.disabled) return;
    if (e.key === 'ArrowRight' && hasChildren) {
      if (!expanded) {
        e.preventDefault();
        onToggleExpand(item);
      } else {
        const group = e.currentTarget.closest('li')?.querySelector<HTMLElement>('[role="group"] [data-tk-tree-item="true"]');
        if (group) {
          e.preventDefault();
          group.focus();
        }
      }
      return;
    }
    if (e.key === 'ArrowLeft') {
      if (hasChildren && expanded) {
        e.preventDefault();
        onToggleExpand(item);
      } else {
        const parentLi = e.currentTarget.closest('ul[role="group"]')?.closest('li[role="treeitem"]');
        const parentBtn = parentLi?.querySelector<HTMLElement>(':scope > [data-tk-tree-item="true"]');
        if (parentBtn) {
          e.preventDefault();
          parentBtn.focus();
        }
      }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
      const tree = e.currentTarget.closest('[role="tree"]');
      if (!tree) return;
      const all = Array.from(tree.querySelectorAll<HTMLElement>('[data-tk-tree-item="true"]')).filter((el) => {
        if (el.getAttribute('aria-disabled') === 'true') return false;
        const hiddenParent = el.closest('.tk-collapse[aria-hidden="true"]');
        return !hiddenParent;
      });
      const idx = all.indexOf(e.currentTarget);
      if (idx === -1 || !all.length) return;
      e.preventDefault();
      if (e.key === 'Home') all[0]?.focus();
      else if (e.key === 'End') all[all.length - 1]?.focus();
      else if (e.key === 'ArrowDown') all[Math.min(idx + 1, all.length - 1)]?.focus();
      else if (e.key === 'ArrowUp') all[Math.max(idx - 1, 0)]?.focus();
    }
  };

  return (
    <li
      role="treeitem"
      aria-expanded={hasChildren ? expanded : undefined}
      aria-selected={selected}
      aria-disabled={item.disabled || undefined}
      className="tk-treeview__node"
    >
      <Tag
        data-tk-tree-item="true"
        className={cx(
          'tk-treeview__row',
          selected && 'tk-treeview__row--selected',
          item.disabled && 'tk-treeview__row--disabled',
        )}
        {...(Tag === 'a' ? { href: item.href } : { type: 'button' as const })}
        disabled={Tag === 'button' ? item.disabled : undefined}
        style={{ paddingInlineStart: `${8 + depth * indent}px` }}
        onClick={(e: MouseEvent<HTMLElement>) => onNodeClick(item, hasChildren, e)}
        onKeyDown={handleKeyDown}
      >
        <span className={cx('tk-treeview__chevron', !hasChildren && 'tk-treeview__chevron--empty', expanded && 'tk-treeview__chevron--open')}>
          {hasChildren ? (expandIcon ?? <Icon name="chevron-right" size={18} />) : null}
        </span>
        {leadingIcon ? <span className="tk-treeview__icon">{leadingIcon}</span> : null}
        <span className="tk-treeview__label">{labelNode}</span>
        {item.badge !== undefined ? <span className="tk-treeview__badge">{item.badge}</span> : null}
      </Tag>

      {hasChildren ? (
        <Collapse open={expanded}>
          <ul
            role="group"
            className={cx('tk-treeview__group', showLines && 'tk-treeview__group--lines')}
            style={{ '--tk-tree-guide-offset': `${8 + depth * indent + 9}px` } as React.CSSProperties}
          >
            {item.children!.map((child) => (
              <TreeNode
                key={child.id}
                item={child}
                depth={depth + 1}
                selectedId={selectedId}
                expandedSet={expandedSet}
                showLines={showLines}
                showDefaultIcons={showDefaultIcons}
                indent={indent}
                expandIcon={expandIcon}
                renderLabel={renderLabel}
                onNodeClick={onNodeClick}
                onToggleExpand={onToggleExpand}
              />
            ))}
          </ul>
        </Collapse>
      ) : null}
    </li>
  );
}

function TreeViewInner<T = unknown>(
  {
    items,
    selectedId,
    defaultSelectedId,
    onSelect,
    expandedIds,
    defaultExpandedIds,
    onExpandedChange,
    defaultExpandAll = false,
    variant = 'default',
    showLines = true,
    showDefaultIcons = false,
    indent = 16,
    expandIcon,
    renderLabel,
    className,
    'aria-label': ariaLabel = 'Tree view',
    ...rest
  }: TreeViewProps<T>,
  ref: Ref<HTMLUListElement>,
) {
  const rootRef = useRef<HTMLUListElement | null>(null);
  const initialExpanded = useMemo(
    () => (defaultExpandedIds ?? (defaultExpandAll ? collectExpandableIds(items) : [])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [selected, setSelected] = useControllableState<string | undefined>({
    value: selectedId,
    defaultValue: defaultSelectedId,
  });
  const [expandedList, setExpandedList] = useControllableState<string[]>({
    value: expandedIds,
    defaultValue: initialExpanded,
  });

  const expandedSet = useMemo(() => new Set(expandedList), [expandedList]);

  const toggleExpand = (item: TreeItem<T>) => {
    const next = expandedSet.has(item.id)
      ? expandedList.filter((id) => id !== item.id)
      : [...expandedList, item.id];
    setExpandedList(next);
    onExpandedChange?.(next, item);
  };

  const handleNodeClick = (item: TreeItem<T>, hasChildren: boolean, event: MouseEvent<HTMLElement>) => {
    if (item.disabled) return;
    if (hasChildren) toggleExpand(item);
    setSelected(item.id);
    onSelect?.(item.id, item, event);
  };

  return (
    <ul
      ref={mergeRefs(ref, rootRef)}
      role="tree"
      aria-label={ariaLabel}
      className={cx('tk-treeview', variant === 'compact' && 'tk-treeview--compact', className)}
      {...rest}
    >
      {items.map((item) => (
        <TreeNode
          key={item.id}
          item={item}
          depth={0}
          selectedId={selected}
          expandedSet={expandedSet}
          showLines={showLines}
          showDefaultIcons={showDefaultIcons}
          indent={indent}
          expandIcon={expandIcon}
          renderLabel={renderLabel}
          onNodeClick={handleNodeClick}
          onToggleExpand={toggleExpand}
        />
      ))}
    </ul>
  );
}

/** Recursive hierarchical tree view for nested lists, file explorers, and sidebar navigation. */
export const TreeView = forwardRef(TreeViewInner) as <T = unknown>(
  props: TreeViewProps<T> & { ref?: Ref<HTMLUListElement> },
) => ReactElement | null;
