import { createContext, useCallback, useContext, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { themes, blueTheme, type BuiltInThemeName } from '../theme/builtin';
import { themeToCssVars } from '../theme/createTheme';
import type { Theme } from '../theme/types';
import { cx } from '../utils/cx';

export interface ThemeContextValue {
  /** The active theme object. */
  theme: Theme;
  /** Switch theme at runtime. Accepts a theme object or the name of a built-in theme. */
  setTheme: (theme: Theme | BuiltInThemeName) => void;
  /** CSS custom properties for the active theme (used by portals). */
  cssVars: CSSProperties;
}

const defaultVars = themeToCssVars(blueTheme) as CSSProperties;
const ThemeContext = createContext<ThemeContextValue>({
  theme: blueTheme,
  setTheme: () => {},
  cssVars: defaultVars,
});

export interface ThemeProviderProps {
  /** Controlled theme (object or built-in name: "blue" | "pink" | "dark"). */
  theme?: Theme | BuiltInThemeName;
  /** Initial theme when uncontrolled. Defaults to "blue". */
  defaultTheme?: Theme | BuiltInThemeName;
  /** Called when `setTheme` is used. */
  onThemeChange?: (theme: Theme) => void;
  /**
   * Where the CSS variables are applied. `wrapper` renders a `<div>` (default, SSR friendly);
   * `root` writes them to `<html>` so the whole page is themed.
   */
  target?: 'wrapper' | 'root';
  /** Paint the theme surface colour behind the wrapper. Default `true`. */
  paintSurface?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

function resolve(t: Theme | BuiltInThemeName): Theme {
  return typeof t === 'string' ? themes[t] ?? blueTheme : t;
}

/**
 * Provides a theme to all TonalKit components below it.
 * @example <ThemeProvider theme="dark"><App /></ThemeProvider>
 */
export function ThemeProvider({
  theme: themeProp,
  defaultTheme = 'blue',
  onThemeChange,
  target = 'wrapper',
  paintSurface = true,
  className,
  style,
  children,
}: ThemeProviderProps) {
  const [inner, setInner] = useState<Theme>(() => resolve(defaultTheme));
  const theme = themeProp !== undefined ? resolve(themeProp) : inner;

  const setTheme = useCallback(
    (next: Theme | BuiltInThemeName) => {
      const t = resolve(next);
      if (themeProp === undefined) setInner(t);
      onThemeChange?.(t);
    },
    [themeProp, onThemeChange],
  );

  const cssVars = useMemo(() => themeToCssVars(theme) as CSSProperties, [theme]);
  const value = useMemo(() => ({ theme, setTheme, cssVars }), [theme, setTheme, cssVars]);

  useEffect(() => {
    if (target !== 'root') return;
    const el = document.documentElement;
    const entries = Object.entries(cssVars) as Array<[string, string]>;
    for (const [k, v] of entries) el.style.setProperty(k, v);
    const prevScheme = el.style.colorScheme;
    el.style.colorScheme = theme.mode;
    el.dataset.tkTheme = theme.name;
    return () => {
      for (const [k] of entries) el.style.removeProperty(k);
      el.style.colorScheme = prevScheme;
      delete el.dataset.tkTheme;
    };
  }, [target, cssVars, theme]);

  if (target === 'root') {
    return (
      <ThemeContext.Provider value={value}>
        <div className={cx('tk-root', paintSurface && 'tk-root--surface', className)} data-tk-theme={theme.name} style={style}>
          {children}
        </div>
      </ThemeContext.Provider>
    );
  }
  return (
    <ThemeContext.Provider value={value}>
      <div
        className={cx('tk-root', paintSurface && 'tk-root--surface', className)}
        data-tk-theme={theme.name}
        style={{ ...cssVars, colorScheme: theme.mode, ...style }}
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

/** Access the active theme and `setTheme`. */
export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
