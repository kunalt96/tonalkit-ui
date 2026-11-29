# Contributing

```bash
npm install            # install all workspaces
npm run build          # build the library (packages/react → dist)
npm run dev:docs       # start the docs site (build the library once first)
npm run verify         # typecheck everything and build the docs
```

## Project layout

```
packages/react   the npm package "tonalkit" (React components + theme)
  src/theme        pure-TS theme tokens, built-in themes, createTheme   → "tonalkit/theme"
  src/provider     ThemeProvider / useTheme
  src/components   one folder per component: Component.tsx + Component.css
  src/layout       Container, Grid, Stack
  src/hooks        shared hooks
  scripts          build-css.mjs (bundles all CSS) and gen-themes.mjs
docs             Vite + React documentation site (deployed to GitHub Pages)
  src/content      one TypeScript file per component group: examples + API tables
```

## Adding a component

1. Create `packages/react/src/components/Name/Name.tsx` and `Name.css` (class prefix `tk-`, use only `--tk-*` variables, no hard-coded colours).
2. Export it (and its prop types) from `packages/react/src/index.ts`.
3. Document it in `docs/src/content/*.ts`: description, examples (each a single JSX expression or arrow function), API table, accessibility notes.
4. Run `npm run verify`.

## Changing built-in theme colours

Edit the seed colours in `packages/react/scripts/gen-themes.mjs`, then run `npm run gen:themes`. The generated file `src/theme/colors.generated.ts` is committed, so the published package contains no colour-generation code.
