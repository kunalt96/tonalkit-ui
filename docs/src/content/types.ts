export interface PropDef {
  name: string;
  type: string;
  default?: string;
  description: string;
  required?: boolean;
}

export interface Example {
  title: string;
  description?: string;
  /** A single expression: a JSX element or an arrow function component. */
  code: string;
  /** Preview layout. Default `row`. */
  layout?: 'row' | 'column' | 'block';
  /** Preview min-height in px. */
  minHeight?: number;
}

export interface ApiTable {
  /** Component or hook name, e.g. `Button`. */
  name: string;
  description?: string;
  props: PropDef[];
}

export interface DocPage {
  slug: string;
  title: string;
  group: 'Layout' | 'Buttons & Inputs' | 'Data Display' | 'Feedback' | 'Navigation' | 'Surfaces & Overlays';
  description: string;
  /** Names to show in the import snippet. */
  imports: string[];
  examples: Example[];
  api: ApiTable[];
  accessibility?: string[];
  notes?: string[];
}

export const p = (name: string, type: string, def: string | undefined, description: string, required = false): PropDef => ({ name, type, default: def, description, required });
