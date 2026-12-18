#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const pkgPaths = [
  'package.json',
  'packages/react/package.json',
  'docs/package.json',
];

const changelog = readFileSync(resolve(root, 'CHANGELOG.md'), 'utf8');
const match = changelog.match(/^##\s+([0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?)\s*$/m);

if (!match) {
  console.error('ERROR: No "## x.y.z" version heading found in CHANGELOG.md');
  process.exit(1);
}

const changelogVersion = match[1];
let mismatch = false;

console.log(`CHANGELOG.md latest: ${changelogVersion}`);
for (const rel of pkgPaths) {
  const pkg = JSON.parse(readFileSync(resolve(root, rel), 'utf8'));
  const ok = pkg.version === changelogVersion;
  if (!ok) mismatch = true;
  console.log(`  ${ok ? 'OK  ' : 'FAIL'} ${rel} -> ${pkg.version}`);
}

if (mismatch) {
  console.error('\nVersion mismatch detected! Align CHANGELOG.md and all package.json files.');
  process.exit(1);
}

console.log('\nAll versions match!');
