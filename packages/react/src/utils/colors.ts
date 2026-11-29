/** Colour roles available to components through the `color` prop. */
export type ColorRole = 'primary' | 'secondary' | 'tertiary' | 'error' | 'success' | 'warning' | 'info';
export type Severity = 'info' | 'success' | 'warning' | 'error';
export const colorClass = (c: ColorRole | undefined) => (c ? `tk-c-${c}` : undefined);
