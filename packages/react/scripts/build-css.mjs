// Concatenates every component stylesheet into dist/styles.css:
//   default (blue) theme variables + base + layout + generated grid classes + component CSS,
// all wrapped in `@layer tonalkit` so consumer CSS always wins without specificity fights.
import { readFileSync, writeFileSync, readdirSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { transform } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.css') ? [p] : [];
  });
}

const { themeToCssVars, blueTheme } = await import(pathToFileURL(join(root, 'dist/theme.js')).href);
const defaults = `:root {\n${Object.entries(themeToCssVars(blueTheme)).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}\n`;

const bps = { xs: 0, sm: 600, md: 840, lg: 1200, xl: 1600 };
let grid = '';
for (const [bp, min] of Object.entries(bps)) {
  let rules = '';
  for (let n = 1; n <= 12; n++) rules += `.tk-col-${bp}-${n}{grid-column-end:span ${n}}\n`;
  rules += `.tk-col-${bp}-auto{grid-column-end:auto}\n`;
  for (let n = 0; n <= 11; n++) rules += `.tk-col-offset-${bp}-${n}{grid-column-start:${n + 1}}\n`;
  grid += min === 0 ? rules : `@media (min-width:${min}px){\n${rules}}\n`;
}
grid += '.tk-col--full{grid-column:1 / -1}\n';

const files = walk(src).sort((a, b) => {
  const rank = (p) => (p.endsWith('base.css') ? 0 : p.includes('/layout/') ? 1 : 2);
  return rank(a) - rank(b) || a.localeCompare(b);
});
const body = files.map((f) => readFileSync(f, 'utf8')).join('\n');
const css = `@layer tonalkit {\n${defaults}\n${body}\n${grid}\n}\n`;
const out = await transform(css, { loader: 'css', minify: true });
mkdirSync(join(root, 'dist'), { recursive: true });
writeFileSync(join(root, 'dist/styles.css'), out.code);
console.log(`styles.css: ${files.length} files, ${(out.code.length / 1024).toFixed(1)} KB`);

// Mark the React entry as a client module (Next.js App Router etc.).
for (const f of ['index.js', 'index.cjs']) {
  const p = join(root, 'dist', f);
  const code = readFileSync(p, 'utf8');
  if (!code.startsWith('"use client"')) writeFileSync(p, '"use client";\n' + code);
}
