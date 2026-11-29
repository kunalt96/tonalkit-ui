# TonalKit

Material Design 3 React component library with a token-driven theme system, layout primitives, 30+ accessible components and three built-in themes (blue, pink, dark).

- 📚 **Docs:** deployed from `docs/` to GitHub Pages (see below)
- 📦 **Package:** [`@kuntiwar/tonalkit`](packages/react) on npm

```bash
npm install @kuntiwar/tonalkit
```

```tsx
import { ThemeProvider, Button } from '@kuntiwar/tonalkit';
import '@kuntiwar/tonalkit/styles.css';

export default function App() {
  return (
    <ThemeProvider theme="blue">
      <Button>Hello Material</Button>
    </ThemeProvider>
  );
}
```

See [`packages/react/README.md`](packages/react/README.md) for the full API overview, or run the docs locally.

## Repository

| Path | What |
| --- | --- |
| `packages/react` | The npm package `@kuntiwar/tonalkit` (React components, theme, CSS) |
| `docs` | Documentation site (Vite + React), live editable examples |
| `.github/workflows` | CI, GitHub Pages deploy, npm release |

## Develop

```bash
npm install
npm run build        # builds packages/react/dist
npm run dev:docs     # docs site at http://localhost:5173 (needs the build above)
npm run verify       # typecheck + production build of everything
```

## First release checklist (v1.0.0)

1. **Create the GitHub repository** and push this code to `main`.
2. **Set your repo name** in the placeholders: `npm run set-repo -- <owner>/<repo>`, then commit.
3. **Enable GitHub Pages:** *Settings → Pages → Source: GitHub Actions*. The *Docs* workflow then publishes the site to `https://<owner>.github.io/<repo>/` on every push to `main`.
4. **Create an npm account** (with 2FA) and check the package name is free: `npm view @kuntiwar/tonalkit` should answer *404*. If it is taken, change `name` in `packages/react/package.json` and the `@kuntiwar/tonalkit` imports in `docs/` (or use a scope like `@your-scope/tonalkit`).
5. **Create an npm token:** npmjs.com → *Access Tokens → Generate New Token → Granular*, permission *Read and write* for packages, and add it to the repo as the secret **`NPM_TOKEN`** (*Settings → Secrets and variables → Actions*).
6. **Dry run locally:** `npm ci && npm run verify && npm pack -w @kuntiwar/tonalkit --dry-run`.
7. **Tag and push:**
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
   The *Release* workflow checks the tag matches the package version, runs the full verification, publishes to npm and creates the GitHub release from `CHANGELOG.md`.
8. **Check:** `npm view @kuntiwar/tonalkit version`, then install it in a fresh app.

For later versions: bump `version` in `packages/react/package.json`, add a `## x.y.z` section to `CHANGELOG.md`, commit, tag `vx.y.z`, push the tag.

Manual publish (without CI): `npm login && npm run build && npm publish -w @kuntiwar/tonalkit --access public`.

## React Native

The `@kuntiwar/tonalkit/theme` entry is plain TypeScript (no React, no DOM) and exposes the same tokens, `createTheme` and built-in themes. A future `@kuntiwar/tonalkit-native` package can render native components from those tokens, so web and native share one theme.

## License

MIT
