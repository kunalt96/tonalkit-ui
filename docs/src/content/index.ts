import type { DocPage } from './types';
import { layoutPages } from './layout';
import { inputPages } from './inputs';
import { displayPages } from './display';
import { feedbackPages } from './feedback';
import { navigationPages } from './navigation';
import { overlayPages } from './overlays';

export const pages: DocPage[] = [...layoutPages, ...inputPages, ...displayPages, ...feedbackPages, ...navigationPages, ...overlayPages];
export const groups: DocPage['group'][] = ['Layout', 'Buttons & Inputs', 'Data Display', 'Feedback', 'Navigation', 'Surfaces & Overlays'];
export const bySlug = (slug: string) => pages.find((p) => p.slug === slug);
