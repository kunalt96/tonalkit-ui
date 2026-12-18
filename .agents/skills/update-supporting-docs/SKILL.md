---
name: update-supporting-docs
description: >-
  Update supporting release documentation (CHANGELOG.md, CONTRIBUTING.md, root README.md,
  and packages/react/README.md) when preparing to publish, and verify that the latest
  CHANGELOG.md version matches every package.json in the repository.
---

# Update Supporting Docs & Release Version Parity

Use this skill whenever preparing a release, bumping a package version, or getting ready to publish `@kuntiwar/tonalkit` to npm.

## Workflow

### 1. Gather Changes Since the Last Release
1. Find the latest git tag and commits since that tag:
   ```bash
   git describe --tags --abbrev=0
   git log <last-tag>..HEAD --oneline
   ```
2. Check which components, hooks, exports (`packages/react/src/index.ts`), docs pages (`docs/src/content/`), or workflows (`.github/workflows/`) were added or changed.

### 2. Check Version Parity Across `CHANGELOG.md` & Every `package.json`
Run the bundled verification script:
```bash
node .agents/skills/update-supporting-docs/scripts/check-versions.mjs
```
Confirm that:
- The **top** `## x.y.z` heading in `CHANGELOG.md` (no `v` prefix, as required by `.github/workflows/release.yml`) matches `"version"` in **every** `package.json`:
  - `package.json`
  - `packages/react/package.json`
  - `docs/package.json`
- If you are preparing a new version `x.y.z`, bump all `package.json` files to match before publishing.
- Also check `docs/src/App.tsx` footer version (`TonalKit vx.y.z`) if applicable.

### 3. Update `CHANGELOG.md`
- Keep entries in **reverse-chronological order** (newest version at the top, right below the intro).
- Use exact `## x.y.z` headings so `.github/workflows/release.yml` extracts release notes automatically.
- Group bullets by package/area (`@kuntiwar/tonalkit`, `Docs`, `CI/CD`, `README`) and only state implemented features and exports you verified in the codebase.

### 4. Update `README.md` and `packages/react/README.md`
- **`packages/react/README.md`** (published to npm):
  - Verify all exported components and hooks are listed in the **Component Catalog** table.
  - Ensure installation (`npm` / `pnpm` / `yarn`), Quick Start, Next.js App Router, and `@kuntiwar/tonalkit/theme` snippets are accurate.
- **Root `README.md`**:
  - Verify **Highlights**, **Repository Structure**, **Local Development** scripts, and **Releasing a New Version** (OIDC Trusted Publishing workflow) match the current repo.

### 5. Update `CONTRIBUTING.md`
- Verify setup commands (`npm install`, `npm run build`, `npm run dev:docs`, `npm run verify`).
- Ensure guidelines for adding new components (CSS tokens `--tk-*`, `src/index.ts` exports, `docs/src/content/` examples, and `review-code` / `npm run verify` gates) match current repository conventions.

### 6. Final Verification Gate
Before concluding, run:
1. `node .agents/skills/update-supporting-docs/scripts/check-versions.mjs` — must exit `0` with all versions matching.
2. `npm run verify` — must exit `0` (typecheck + library build + docs build).
