/** Colour roles, following Material Design 3 (plus success / warning / info). */
export interface ThemeColors {
  primary: string; onPrimary: string; primaryContainer: string; onPrimaryContainer: string;
  secondary: string; onSecondary: string; secondaryContainer: string; onSecondaryContainer: string;
  tertiary: string; onTertiary: string; tertiaryContainer: string; onTertiaryContainer: string;
  error: string; onError: string; errorContainer: string; onErrorContainer: string;
  success: string; onSuccess: string; successContainer: string; onSuccessContainer: string;
  warning: string; onWarning: string; warningContainer: string; onWarningContainer: string;
  info: string; onInfo: string; infoContainer: string; onInfoContainer: string;
  surface: string; onSurface: string; surfaceVariant: string; onSurfaceVariant: string;
  surfaceDim: string; surfaceBright: string;
  surfaceContainerLowest: string; surfaceContainerLow: string; surfaceContainer: string;
  surfaceContainerHigh: string; surfaceContainerHighest: string;
  outline: string; outlineVariant: string;
  inverseSurface: string; inverseOnSurface: string; inversePrimary: string;
  surfaceTint: string; scrim: string; shadow: string;
}

export type TypographyRole =
  | 'displayLarge' | 'displayMedium' | 'displaySmall'
  | 'headlineLarge' | 'headlineMedium' | 'headlineSmall'
  | 'titleLarge' | 'titleMedium' | 'titleSmall'
  | 'bodyLarge' | 'bodyMedium' | 'bodySmall'
  | 'labelLarge' | 'labelMedium' | 'labelSmall';

export interface TypographyStyle {
  fontSize: string;
  lineHeight: string;
  fontWeight: number;
  letterSpacing: string;
}

export interface ThemeShape { none: string; xs: string; sm: string; md: string; lg: string; xl: string; xxl: string; full: string }
export interface ThemeElevation { 0: string; 1: string; 2: string; 3: string; 4: string; 5: string }
export interface ThemeMotion {
  duration: { short1: string; short2: string; short3: string; short4: string; medium1: string; medium2: string; medium3: string; medium4: string; long1: string; long2: string };
  easing: { standard: string; standardDecelerate: string; standardAccelerate: string; emphasized: string; emphasizedDecelerate: string; emphasizedAccelerate: string };
}
export interface ThemeZIndex { sticky: number; drawer: number; modal: number; popover: number; toast: number; tooltip: number }

export interface Theme {
  /** Unique name, e.g. "blue". Exposed as `data-tk-theme` on the root element. */
  name: string;
  /** Used to set the CSS `color-scheme` so native controls match. */
  mode: 'light' | 'dark';
  colors: ThemeColors;
  typography: { fontFamily: string; scale: Record<TypographyRole, TypographyStyle> };
  shape: ThemeShape;
  elevation: ThemeElevation;
  motion: ThemeMotion;
  zIndex: ThemeZIndex;
  /** Base spacing unit in px (default 4). */
  spacing: number;
}

export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };
