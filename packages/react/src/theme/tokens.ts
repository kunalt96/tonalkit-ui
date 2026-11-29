import type { Theme, TypographyRole, TypographyStyle } from './types';

const t = (size: number, line: number, weight: number, tracking: number): TypographyStyle => ({
  fontSize: `${size / 16}rem`,
  lineHeight: `${line / 16}rem`,
  fontWeight: weight,
  letterSpacing: `${tracking / 16}rem`,
});

/** Material Design 3 type scale. */
export const typographyScale: Record<TypographyRole, TypographyStyle> = {
  displayLarge: t(57, 64, 400, -0.25), displayMedium: t(45, 52, 400, 0), displaySmall: t(36, 44, 400, 0),
  headlineLarge: t(32, 40, 400, 0), headlineMedium: t(28, 36, 400, 0), headlineSmall: t(24, 32, 400, 0),
  titleLarge: t(22, 28, 400, 0), titleMedium: t(16, 24, 500, 0.15), titleSmall: t(14, 20, 500, 0.1),
  bodyLarge: t(16, 24, 400, 0.5), bodyMedium: t(14, 20, 400, 0.25), bodySmall: t(12, 16, 400, 0.4),
  labelLarge: t(14, 20, 500, 0.1), labelMedium: t(12, 16, 500, 0.5), labelSmall: t(11, 16, 500, 0.5),
};

export const defaultFontFamily = "Roboto, 'Helvetica Neue', Arial, system-ui, -apple-system, 'Segoe UI', sans-serif";

export const defaultShape: Theme['shape'] = {
  none: '0', xs: '4px', sm: '8px', md: '12px', lg: '16px', xl: '28px', xxl: '48px', full: '9999px',
};

export const defaultElevation: Theme['elevation'] = {
  0: 'none',
  1: '0 1px 2px rgb(0 0 0 / 0.30), 0 1px 3px 1px rgb(0 0 0 / 0.15)',
  2: '0 1px 2px rgb(0 0 0 / 0.30), 0 2px 6px 2px rgb(0 0 0 / 0.15)',
  3: '0 1px 3px rgb(0 0 0 / 0.30), 0 4px 8px 3px rgb(0 0 0 / 0.15)',
  4: '0 2px 3px rgb(0 0 0 / 0.30), 0 6px 10px 4px rgb(0 0 0 / 0.15)',
  5: '0 4px 4px rgb(0 0 0 / 0.30), 0 8px 12px 6px rgb(0 0 0 / 0.15)',
};

export const defaultMotion: Theme['motion'] = {
  duration: {
    short1: '50ms', short2: '100ms', short3: '150ms', short4: '200ms',
    medium1: '250ms', medium2: '300ms', medium3: '350ms', medium4: '400ms',
    long1: '450ms', long2: '500ms',
  },
  easing: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
    standardDecelerate: 'cubic-bezier(0, 0, 0, 1)',
    standardAccelerate: 'cubic-bezier(0.3, 0, 1, 1)',
    emphasized: 'cubic-bezier(0.2, 0, 0, 1)',
    emphasizedDecelerate: 'cubic-bezier(0.05, 0.7, 0.1, 1)',
    emphasizedAccelerate: 'cubic-bezier(0.3, 0, 0.8, 0.15)',
  },
};

export const defaultZIndex: Theme['zIndex'] = {
  sticky: 100, drawer: 200, modal: 300, popover: 400, toast: 500, tooltip: 600,
};

/** Material 3 window size classes (min-width in px). */
export const breakpoints = { xs: 0, sm: 600, md: 840, lg: 1200, xl: 1600 } as const;
export type Breakpoint = keyof typeof breakpoints;
export const breakpointKeys: Breakpoint[] = ['xs', 'sm', 'md', 'lg', 'xl'];
