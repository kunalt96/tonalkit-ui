import { blueTheme } from './builtin';
import type { DeepPartial, Theme, TypographyRole } from './types';

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function deepMerge<T>(base: T, override: unknown): T {
  if (!isObject(base) || !isObject(override)) return (override === undefined ? base : override) as T;
  const out: Record<string, unknown> = { ...base };
  for (const key of Object.keys(override)) {
    const value = override[key];
    if (value === undefined) continue;
    out[key] = isObject(value) && isObject(out[key]) ? deepMerge(out[key], value) : value;
  }
  return out as T;
}

/**
 * Create a theme by overriding any part of a base theme (default: the blue theme).
 * @example createTheme({ name: 'brand', colors: { primary: '#6750A4' } })
 */
export function createTheme(overrides: DeepPartial<Theme> = {}, base: Theme = blueTheme): Theme {
  return deepMerge(base, overrides);
}

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** Convert a theme to a flat map of CSS custom properties (all prefixed with `--tk-`). */
export function themeToCssVars(theme: Theme): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [k, v] of Object.entries(theme.colors)) vars[`--tk-color-${kebab(k)}`] = v;

  vars['--tk-font-family'] = theme.typography.fontFamily;
  for (const role of Object.keys(theme.typography.scale) as TypographyRole[]) {
    const s = theme.typography.scale[role];
    const r = kebab(role);
    vars[`--tk-type-${r}`] = `${s.fontWeight} ${s.fontSize}/${s.lineHeight} ${theme.typography.fontFamily}`;
    vars[`--tk-tracking-${r}`] = s.letterSpacing;
  }
  for (const [k, v] of Object.entries(theme.shape)) vars[`--tk-radius-${k}`] = v;
  for (const [k, v] of Object.entries(theme.elevation)) vars[`--tk-elevation-${k}`] = v;
  for (const [k, v] of Object.entries(theme.motion.duration)) vars[`--tk-duration-${kebab(k)}`] = v;
  for (const [k, v] of Object.entries(theme.motion.easing)) vars[`--tk-easing-${kebab(k)}`] = v;
  for (const [k, v] of Object.entries(theme.zIndex)) vars[`--tk-z-${kebab(k)}`] = String(v);
  vars['--tk-space'] = `${theme.spacing}px`;
  return vars;
}

/** Serialise a theme to CSS text, e.g. for SSR or static stylesheets. */
export function themeToCss(theme: Theme, selector = ':root'): string {
  const body = Object.entries(themeToCssVars(theme)).map(([k, v]) => `  ${k}: ${v};`).join('\n');
  return `${selector} {\n  color-scheme: ${theme.mode};\n${body}\n}`;
}
