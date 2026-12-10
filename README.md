# Library Management System (Day 7)

A responsive, mobile-first Library Management System built with **Vite**, **ES Modules**, and **Vitest**.

## Features

- **Vite Configuration Environments**:
  - Mode-aware `vite.config.js` (`development`, `staging`, `production`) using `loadEnv`.
  - Absolute import aliases (`@`, `@config`, `@utils`, `@services`, `@styles`, `@assets`).
  - Build optimization with `esbuild` minification, CSS code splitting, `assetsInlineLimit`, and deterministic `manualChunks`.
- **Environment-Driven Config**:
  - Settings (`VITE_APP_TITLE`, `VITE_MAX_BORROW_LIMIT`, `VITE_LOAN_DURATION_DAYS`, `VITE_STORAGE_KEY`, `VITE_ENABLE_DEBUG_LOGS`) live in `.env` / `.env.production` and are validated in `src/config/appConfig.js`.
- **Mobile-First & Touch-Adapted UI**:
  - Progressive breakpoints at `640px`, `768px`, and `1024px`.
  - `@media (hover: hover) and (pointer: fine)` for pointer hover states and `@media (hover: none)` + `:active` for touchscreens.
  - Minimum `44px` touch targets and `touch-action: manipulation`.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start Vite dev server
- `npm run build` — Production build (`dist/`)
- `npm run build:staging` — Staging mode build
- `npm run preview` — Preview production build
- `npm test` — Run Vitest unit & edge-case tests
