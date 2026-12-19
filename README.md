# TonalKit UI

Material Design 3 React component library with a token-driven theme system, layout primitives, 35+ accessible components, and an interactive documentation site.

[![npm version](https://img.shields.io/npm/v/%40kuntiwar%2Ftonalkit?color=0b6bcb)](https://www.npmjs.com/package/@kuntiwar/tonalkit)
[![Docs](https://img.shields.io/badge/docs-GitHub%20Pages-0b6bcb)](https://kunalt96.github.io/tonalkit-ui/)
[![CI](https://github.com/kunalt96/tonalkit-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/kunalt96/tonalkit-ui/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/%40kuntiwar%2Ftonalkit)](packages/react/LICENSE)

- **Documentation:** [kunalt96.github.io/tonalkit-ui](https://kunalt96.github.io/tonalkit-ui/)
- **npm Package:** [`@kuntiwar/tonalkit`](https://www.npmjs.com/package/@kuntiwar/tonalkit)
- **Package README:** [`packages/react/README.md`](packages/react/README.md)

---

## Quick Start

```bash
npm install @kuntiwar/tonalkit
```

```tsx
import '@kuntiwar/tonalkit/styles.css';
import { ThemeProvider, Button } from '@kuntiwar/tonalkit';

export default function App() {
  return (
    <ThemeProvider theme="blue">
      <Button>Hello Material</Button>
    </ThemeProvider>
  );
}
```

---

## Highlights

- **Material Design 3** — Tonal surfaces, state layers, pill buttons, M3 type scale, and three built-in themes (`blue`, `pink`, `dark`).
- **Zero runtime CSS-in-JS** — Styles live in `@layer tonalkit` so consumer CSS overrides cleanly without specificity battles.
- **Rich Data & App Primitives** — `DataGrid` *(BETA)* (virtualization, n-level grouping, `dataSource`, sorting, column resize/pinning/visibility, quick filter, CSV export), `Filter` *(BETA)* (`useFilterEngine` headless hook + sidebar UI), `ChatBot` *(BETA)* (AI streaming & non-AI support flows), `CommandPalette`, `TreeView`, `Rating`, `Calendar`, `ContextMenu`, `Modal`, `Sidebar`, and more.
- **Pure TypeScript Theme Entry** — `@kuntiwar/tonalkit/theme` has zero React or DOM dependencies, ready for SSR or shared React Native themes.

---

## Repository Structure

| Path | Description |
| --- | --- |
| [`packages/react`](packages/react) | The `@kuntiwar/tonalkit` npm package (React components, theme system, compiled CSS) |
| [`docs`](docs) | Vite + React documentation site with live editable examples |
| [`.github/workflows`](.github/workflows) | CI (`ci.yml`), GitHub Pages deploy (`docs.yml`), and OIDC npm release (`release.yml`) |
| [`CHANGELOG.md`](CHANGELOG.md) | Release history |

---

## Local Development

Requires **Node.js >= 18**.

```bash
npm install          # install workspace dependencies
npm run build        # build packages/react/dist
npm run dev:docs     # start docs site at http://localhost:5173 (run build first)
npm run verify       # run typecheck + production build for library & docs
```

---

## Releasing a New Version

Publishing is automated via GitHub Actions ([`.github/workflows/release.yml`](.github/workflows/release.yml)) using **npm OIDC Trusted Publishing** (no static `NPM_TOKEN` needed):

1. Add a `## x.y.z` section to [`CHANGELOG.md`](CHANGELOG.md).
2. Bump the version in [`packages/react/package.json`](packages/react/package.json):
   ```bash
   npm version patch -w @kuntiwar/tonalkit --no-git-tag-version
   ```
3. Verify locally:
   ```bash
   npm run verify
   ```
4. Commit and push to `main`:
   ```bash
   git add -A
   git commit -m "chore: release vx.y.z"
   git push origin main
   ```
5. Tag and push the tag to trigger the release workflow:
   ```bash
   git tag vx.y.z
   git push origin vx.y.z
   ```

The `Release` workflow verifies the tag matches `packages/react/package.json`, runs `npm run verify`, publishes `@kuntiwar/tonalkit` to npm with provenance, and creates a GitHub Release from `CHANGELOG.md`.

---

## License

[MIT](packages/react/LICENSE)
