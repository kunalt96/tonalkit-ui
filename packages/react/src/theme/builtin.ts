import { blueColors, pinkColors, darkColors } from './colors.generated';
import { defaultElevation, defaultFontFamily, defaultMotion, defaultShape, defaultZIndex, typographyScale } from './tokens';
import type { Theme } from './types';

const shared = {
  typography: { fontFamily: defaultFontFamily, scale: typographyScale },
  shape: defaultShape,
  elevation: defaultElevation,
  motion: defaultMotion,
  zIndex: defaultZIndex,
  spacing: 4,
};

/** Blue on white (light). */
export const blueTheme: Theme = { name: 'blue', mode: 'light', colors: blueColors, ...shared };
/** Pink on white (light). */
export const pinkTheme: Theme = { name: 'pink', mode: 'light', colors: pinkColors, ...shared };
/** Dark theme with blue accents. */
export const darkTheme: Theme = { name: 'dark', mode: 'dark', colors: darkColors, ...shared };

/** All built-in themes by name. */
export const themes = { blue: blueTheme, pink: pinkTheme, dark: darkTheme } as const;
export type BuiltInThemeName = keyof typeof themes;
