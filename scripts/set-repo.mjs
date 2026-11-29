// Replace the "your-org/tonalkit" placeholder with your GitHub repository.
// Usage: node scripts/set-repo.mjs <owner>/<repo>
import { readFileSync, writeFileSync } from 'node:fs';

const slug = process.argv[2];
if (!slug || !/^[\w.-]+\/[\w.-]+$/.test(slug)) {
  console.error('Usage: node scripts/set-repo.mjs <owner>/<repo>   e.g. node scripts/set-repo.mjs kunal/tonalkit');
  process.exit(1);
}
const [owner, repo] = slug.split('/');
const files = ['docs/src/App.tsx', 'packages/react/package.json', 'README.md'];
for (const f of files) {
  const before = readFileSync(f, 'utf8');
  const after = before
    .replaceAll('your-org.github.io/tonalkit', `${owner}.github.io/${repo}`)
    .replaceAll('your-org/tonalkit', slug)
    .replaceAll('<user>.github.io/<repo>', `${owner}.github.io/${repo}`);
  if (after !== before) { writeFileSync(f, after); console.log('updated', f); }
}
console.log(`Done. Repository set to https://github.com/${slug}`);
