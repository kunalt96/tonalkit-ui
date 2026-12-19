#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const name = process.argv[2];
if (!name) {
  console.error('Usage: node run-harness.mjs <ComponentName>');
  process.exit(1);
}

const root = process.cwd();
const compDir = resolve(root, 'packages/react/src/components', name);
const tsxPath = join(compDir, `${name}.tsx`);
const cssPath = join(compDir, `${name}.css`);
const indexPath = resolve(root, 'packages/react/src/index.ts');
const contentDir = resolve(root, 'docs/src/content');

let failures = 0;
const report = (ok, label, detail = '') => {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${label}${detail ? ` — ${detail}` : ''}`);
};

console.log(`=== Component Verification Harness: ${name} ===\n`);

// 1. Source & Export checks
report(existsSync(tsxPath), 'Component TSX exists', tsxPath.replace(root + '/', ''));
report(existsSync(cssPath), 'Component CSS exists', cssPath.replace(root + '/', ''));

const indexSrc = readFileSync(indexPath, 'utf8');
const exported = new RegExp(`export\\s*\\{[^}]*\\b${name}\\b[^}]*\\}`).test(indexSrc);
report(exported, 'Exported in src/index.ts');

// 2. Static hygiene scan
if (existsSync(tsxPath)) {
  const tsx = readFileSync(tsxPath, 'utf8');
  const anyMatches = tsx.match(/:\s*any\b|\bas\s+any\b|<any>/g) || [];
  report(anyMatches.length === 0, 'No explicit `any` types', `${anyMatches.length} found`);
  const emptyCatch = tsx.match(/catch\s*(\([^)]*\))?\s*\{\s*\}/g) || [];
  report(emptyCatch.length === 0, 'No empty catch blocks', `${emptyCatch.length} found`);
  const todos = tsx.match(/TODO|FIXME/g) || [];
  report(todos.length === 0, 'No TODO/FIXME leftovers', `${todos.length} found`);
}

if (existsSync(cssPath)) {
  const css = readFileSync(cssPath, 'utf8');
  const hexColors = css.match(/#[0-9a-fA-F]{3,8}/g) || [];
  report(hexColors.length === 0, 'Uses --tk-* tokens (no hardcoded hex in CSS)', `${hexColors.length} hex found`);
}

// 3. Docs presence & sucrase live-example compilation
const contentFiles = readdirSync(contentDir).filter((f) => f.endsWith('.ts') && f !== 'index.ts' && f !== 'types.ts');
let docFound = false;
let examplesChecked = 0;

let transform;
try {
  const sucrasePath = resolve(root, 'node_modules/sucrase/dist/esm/index.js');
  const mod = await import(pathToFileURL(sucrasePath).href);
  transform = mod.transform;
} catch {
  // fallback if hoisted differently
  try {
    const mod = await import('sucrase');
    transform = mod.transform;
  } catch {
    transform = null;
  }
}

for (const file of contentFiles) {
  const full = join(contentDir, file);
  const src = readFileSync(full, 'utf8');
  if (!src.includes(`imports: ['${name}'`) && !src.includes(`title: '${name}'`)) continue;
  docFound = true;

  // Extract the doc object block starting at title: '<name>' or imports: ['<name>'
  let startIdx = src.indexOf(`title: '${name}'`);
  if (startIdx === -1) startIdx = src.indexOf(`title: '${name} (`);
  if (startIdx === -1) startIdx = src.indexOf(`imports: ['${name}'`);
  const slugSlice = src.slice(Math.max(0, startIdx - 180), startIdx);
  const slugMatch = slugSlice.match(/slug:\s*'([^']+)'/);
  const slug = slugMatch ? slugMatch[1] : name.toLowerCase();
  const nextSlugIdx = src.indexOf('  {\n    slug:', startIdx + 1);
  const block = nextSlugIdx > startIdx ? src.slice(startIdx, nextSlugIdx) : src.slice(startIdx);
  console.log(`INFO | Docs route: #/components/${slug}`);

  // Extract example code template literals: code: `...`
  const codeRegex = /code:\s*`([\s\S]*?)`\s*(?:,|\})/g;
  let m;
  while ((m = codeRegex.exec(block)) !== null) {
    examplesChecked++;
    const rawCode = m[1].replace(/\\`/g, '`').replace(/\\\$/g, '$');
    if (transform) {
      try {
        const out = transform(rawCode, { transforms: ['jsx'], production: true }).code.trim().replace(/;+$/, '');
        new Function(`"use strict"; return (${out});`);
      } catch (err) {
        report(false, `Docs example #${examplesChecked} (${file})`, err.message);
      }
    }
  }
  report(examplesChecked > 0, `Docs examples compiled (${file})`, `${examplesChecked} examples`);
}

if (!docFound) {
  report(false, 'Docs entry exists in docs/src/content/');
}

console.log(`\nSummary: ${failures === 0 ? 'ALL HARNESS CHECKS PASSED' : `${failures} CHECK(S) FAILED`}`);
process.exit(failures === 0 ? 0 : 1);
