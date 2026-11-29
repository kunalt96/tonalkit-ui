import { useCallback, useSyncExternalStore } from 'react';
import { breakpointKeys, breakpoints, type Breakpoint } from '../theme/tokens';

/** Subscribe to a CSS media query. Returns `false` during SSR. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {};
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    [query],
  );
  const get = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false);
  return useSyncExternalStore(subscribe, get, () => false);
}

/** True when the viewport is at least the given breakpoint wide. */
export function useBreakpointUp(bp: Breakpoint): boolean {
  return useMediaQuery(`(min-width: ${breakpoints[bp]}px)`);
}

/** The largest breakpoint that currently matches (`xs` during SSR). */
export function useBreakpoint(): Breakpoint {
  const sm = useBreakpointUp('sm');
  const md = useBreakpointUp('md');
  const lg = useBreakpointUp('lg');
  const xl = useBreakpointUp('xl');
  const flags = [true, sm, md, lg, xl];
  let current: Breakpoint = 'xs';
  breakpointKeys.forEach((k, i) => {
    if (flags[i]) current = k;
  });
  return current;
}
