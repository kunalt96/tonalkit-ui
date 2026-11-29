import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';

export type Placement =
  | 'top' | 'top-start' | 'top-end'
  | 'bottom' | 'bottom-start' | 'bottom-end'
  | 'left' | 'left-start' | 'left-end'
  | 'right' | 'right-start' | 'right-end';

export interface VirtualPoint { x: number; y: number }

interface Rect { top: number; left: number; width: number; height: number }

const opposite: Record<string, string> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
const PAD = 8;

function place(anchor: Rect, float: Rect, placement: Placement, offset: number) {
  const [side, align = 'center'] = placement.split('-') as [string, string?];
  let top = 0;
  let left = 0;
  if (side === 'top') top = anchor.top - float.height - offset;
  else if (side === 'bottom') top = anchor.top + anchor.height + offset;
  else if (side === 'left') left = anchor.left - float.width - offset;
  else left = anchor.left + anchor.width + offset;

  if (side === 'top' || side === 'bottom') {
    if (align === 'start') left = anchor.left;
    else if (align === 'end') left = anchor.left + anchor.width - float.width;
    else left = anchor.left + anchor.width / 2 - float.width / 2;
  } else {
    if (align === 'start') top = anchor.top;
    else if (align === 'end') top = anchor.top + anchor.height - float.height;
    else top = anchor.top + anchor.height / 2 - float.height / 2;
  }
  return { top, left };
}

export function computePosition(anchor: Rect, float: Rect, placement: Placement, offset: number, vw: number, vh: number) {
  const [side, align] = placement.split('-') as [string, string?];
  let used = placement;
  let pos = place(anchor, float, placement, offset);
  const overflows = (p: { top: number; left: number }) =>
    p.top < PAD || p.left < PAD || p.top + float.height > vh - PAD || p.left + float.width > vw - PAD;
  if (overflows(pos)) {
    const flipped = (align ? `${opposite[side]!}-${align}` : opposite[side]!) as Placement;
    const alt = place(anchor, float, flipped, offset);
    const mainFits = side === 'top' || side === 'bottom'
      ? alt.top >= PAD && alt.top + float.height <= vh - PAD
      : alt.left >= PAD && alt.left + float.width <= vw - PAD;
    if (mainFits) {
      pos = alt;
      used = flipped;
    }
  }
  const left = Math.max(PAD, Math.min(pos.left, vw - float.width - PAD));
  const top = Math.max(PAD, Math.min(pos.top, vh - float.height - PAD));
  return { top, left, placement: used };
}

interface Options {
  open: boolean;
  anchorRef?: RefObject<HTMLElement | null>;
  point?: VirtualPoint | null;
  placement?: Placement;
  offset?: number;
}

/** Positions a `position: fixed` floating element next to an anchor element or a point. */
export function useFloating({ open, anchorRef, point, placement = 'bottom', offset = 8 }: Options) {
  const floatingRef = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<{ top: number; left: number; placement: Placement } | null>(null);

  const update = useCallback(() => {
    const el = floatingRef.current;
    if (!el) return;
    let anchor: Rect | null = null;
    if (point) anchor = { top: point.y, left: point.x, width: 0, height: 0 };
    else if (anchorRef?.current) {
      const r = anchorRef.current.getBoundingClientRect();
      anchor = { top: r.top, left: r.left, width: r.width, height: r.height };
    }
    if (!anchor) return;
    const fr = el.getBoundingClientRect();
    const next = computePosition(anchor, { top: 0, left: 0, width: fr.width, height: fr.height }, placement, offset, window.innerWidth, window.innerHeight);
    setState((prev) => (prev && prev.top === next.top && prev.left === next.left && prev.placement === next.placement ? prev : (next as { top: number; left: number; placement: Placement })));
  }, [anchorRef, point, placement, offset]);

  useIsomorphicLayoutEffect(() => {
    if (!open) {
      setState(null);
      return;
    }
    update();
  }, [open, update]);

  useEffect(() => {
    if (!open) return;
    const onChange = () => update();
    window.addEventListener('resize', onChange);
    window.addEventListener('scroll', onChange, true);
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && floatingRef.current) {
      ro = new ResizeObserver(onChange);
      ro.observe(floatingRef.current);
    }
    return () => {
      window.removeEventListener('resize', onChange);
      window.removeEventListener('scroll', onChange, true);
      ro?.disconnect();
    };
  }, [open, update]);

  const style: CSSProperties = {
    position: 'fixed',
    top: state?.top ?? 0,
    left: state?.left ?? 0,
    visibility: state ? 'visible' : 'hidden',
  };
  return { floatingRef, style, placement: state?.placement ?? placement, update };
}
