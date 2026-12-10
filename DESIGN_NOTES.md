# Design Notes — Day 7

## 1. Environment & Configuration Architecture
- All runtime settings are externalized to `.env`, `.env.example`, and `.env.production`.
- `src/config/appConfig.js` exposes `loadAppConfig(env)` so the app reads `import.meta.env` in the browser while unit tests can inject custom `env` objects without mutating globals.
- Numeric settings (`VITE_MAX_BORROW_LIMIT`, `VITE_LOAN_DURATION_DAYS`) are bounded and fall back to safe defaults if misconfigured.

## 2. Vite Build & Asset Pipeline
- `vite.config.js` uses `defineConfig(({ mode }) => ...)` to toggle `sourcemap`, `css.devSourcemap`, and `minify` per environment.
- `resolve.alias` maps `@config`, `@utils`, `@services`, `@styles`, and `@assets` to `src/*`, mirrored in `jsconfig.json`.
- `rollupOptions.output.manualChunks` separates `config` and `core` (`services`/`utils`) for cacheable bundles.
- `assetsInlineLimit: 4096` inlines small assets while hashing larger assets in `dist/assets/`.

## 3. Mobile-First & Touch Adaptations
- Base CSS targets narrow mobile viewports (single-column grid, stacked toolbar, `44px` minimum interactive controls).
- Breakpoints (`640px`, `768px`, `1024px`) progressively expand the form, catalog grid, and sidebar layout.
- Hover effects are gated behind `@media (hover: hover) and (pointer: fine)` to prevent sticky hover states on touch devices, while `:active` provides immediate tactile feedback.
