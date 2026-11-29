import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Portal } from '../../utils/Portal';
import { Icon, type IconName } from '../Icon/Icon';
import type { Severity } from '../../utils/colors';

export type ToastPlacement = 'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';

export interface ToastOptions {
  /** Main message. */
  message: ReactNode;
  /** Optional bold heading. */
  title?: ReactNode;
  /** Colours the icon accent. Default `neutral`. */
  severity?: 'neutral' | Severity;
  /** Auto-dismiss delay in ms. `0` keeps it until closed. Default from the provider (5000). */
  duration?: number;
  /** Action button on the toast. */
  action?: { label: string; onClick?: () => void };
  /** Show a close button. Default `true`. */
  closable?: boolean;
  /** Custom icon or `false`. */
  icon?: ReactNode | false;
  /** Provide an id to update or de-duplicate a toast. */
  id?: string;
  onClose?: () => void;
}

export interface ToastApi {
  /** Show a toast. Returns its id. */
  show: (options: ToastOptions) => string;
  info: (message: ReactNode, options?: Omit<ToastOptions, 'message' | 'severity'>) => string;
  success: (message: ReactNode, options?: Omit<ToastOptions, 'message' | 'severity'>) => string;
  warning: (message: ReactNode, options?: Omit<ToastOptions, 'message' | 'severity'>) => string;
  error: (message: ReactNode, options?: Omit<ToastOptions, 'message' | 'severity'>) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const ToastContext = createContext<ToastApi | null>(null);

/** Access the toast API. Must be used below `ToastProvider`. */
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

interface Item { id: string; options: ToastOptions; closing: boolean }

const icons: Record<Severity, IconName> = { info: 'info', success: 'check-circle', warning: 'warning', error: 'error' };

function ToastItem({ item, defaultDuration, onDismiss, onRemove }: { item: Item; defaultDuration: number; onDismiss: (id: string) => void; onRemove: (id: string) => void }) {
  const { id, options, closing } = item;
  const duration = options.duration ?? defaultDuration;
  const [paused, setPaused] = useState(false);
  const remaining = useRef(duration);
  const startedAt = useRef(0);

  useEffect(() => {
    if (closing || duration === 0 || paused) return;
    startedAt.current = Date.now();
    const t = setTimeout(() => onDismiss(id), remaining.current);
    return () => {
      clearTimeout(t);
      remaining.current = Math.max(500, remaining.current - (Date.now() - startedAt.current));
    };
  }, [closing, duration, paused, id, onDismiss]);

  useEffect(() => {
    if (!closing) return;
    const t = setTimeout(() => onRemove(id), 200);
    return () => clearTimeout(t);
  }, [closing, id, onRemove]);

  const severity = options.severity ?? 'neutral';
  const icon = options.icon === false ? null : options.icon ?? (severity !== 'neutral' ? <Icon name={icons[severity]} /> : null);
  return (
    <div
      role={severity === 'error' ? 'alert' : 'status'}
      className={cx('tk-toast', `tk-toast--${severity}`, closing && 'tk-toast--closing')}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {icon ? <span className="tk-toast__icon">{icon}</span> : null}
      <div className="tk-toast__body">
        {options.title ? <div className="tk-toast__title">{options.title}</div> : null}
        <div className="tk-toast__message">{options.message}</div>
      </div>
      {options.action ? (
        <button type="button" className="tk-toast__action" onClick={() => { options.action?.onClick?.(); onDismiss(id); }}>{options.action.label}</button>
      ) : null}
      {options.closable !== false ? (
        <button type="button" className="tk-toast__close" aria-label="Close" onClick={() => onDismiss(id)}><Icon name="close" size={20} /></button>
      ) : null}
    </div>
  );
}

export interface ToastProviderProps {
  children?: ReactNode;
  /** Where toasts appear. Default `bottom-center`. */
  placement?: ToastPlacement;
  /** Default auto-dismiss time in ms. Default `5000`. */
  duration?: number;
  /** Maximum toasts visible at once. Older ones are dismissed. Default `4`. */
  max?: number;
}

let counter = 0;

/** Provides `useToast()` and renders the toast stack. Place it once near the root, inside `ThemeProvider`. */
export function ToastProvider({ children, placement = 'bottom-center', duration = 5000, max = 4 }: ToastProviderProps) {
  const [items, setItems] = useState<Item[]>([]);

  const remove = useCallback((id: string) => {
    setItems((list) => {
      const found = list.find((i) => i.id === id);
      if (found) found.options.onClose?.();
      return list.filter((i) => i.id !== id);
    });
  }, []);
  const dismiss = useCallback((id: string) => setItems((list) => list.map((i) => (i.id === id ? { ...i, closing: true } : i))), []);
  const dismissAll = useCallback(() => setItems((list) => list.map((i) => ({ ...i, closing: true }))), []);

  const show = useCallback((options: ToastOptions) => {
    const id = options.id ?? `toast-${++counter}`;
    setItems((list) => {
      const without = list.filter((i) => i.id !== id);
      const next = [...without, { id, options, closing: false }];
      const active = next.filter((i) => !i.closing);
      const overflow = active.length - max;
      if (overflow > 0) {
        const drop = new Set(active.slice(0, overflow).map((i) => i.id));
        return next.map((i) => (drop.has(i.id) ? { ...i, closing: true } : i));
      }
      return next;
    });
    return id;
  }, [max]);

  const api = useMemo<ToastApi>(() => ({
    show,
    info: (message, o) => show({ ...o, message, severity: 'info' }),
    success: (message, o) => show({ ...o, message, severity: 'success' }),
    warning: (message, o) => show({ ...o, message, severity: 'warning' }),
    error: (message, o) => show({ ...o, message, severity: 'error' }),
    dismiss,
    dismissAll,
  }), [show, dismiss, dismissAll]);

  const ordered = placement.startsWith('top') ? [...items].reverse() : items;
  return (
    <ToastContext.Provider value={api}>
      {children}
      {items.length > 0 ? (
        <Portal>
          <div className={cx('tk-toaster', `tk-toaster--${placement}`)}>
            {ordered.map((item) => (
              <ToastItem key={item.id} item={item} defaultDuration={duration} onDismiss={dismiss} onRemove={remove} />
            ))}
          </div>
        </Portal>
      ) : null}
    </ToastContext.Provider>
  );
}
