import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '../provider/ThemeProvider';

/** Renders children into `document.body`, carrying over the active theme's CSS variables. */
export function Portal({ children }: { children: ReactNode }) {
  const { theme, cssVars } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || typeof document === 'undefined') return null;
  return createPortal(
    <div className="tk-root tk-portal" data-tk-theme={theme.name} style={{ ...cssVars, colorScheme: theme.mode }}>
      {children}
    </div>,
    document.body,
  );
}
