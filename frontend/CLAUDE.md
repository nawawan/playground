# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm run dev          # Start Vite dev server (localhost:5173)
pnpm run build        # TypeScript check + Vite build
pnpm run lint         # ESLint
pnpm test             # Vitest: unit tests (*.test.ts) + every story (its `play` function is the test)
pnpm run test:unit    # only the unit tests
pnpm run test:stories # only the stories (needs `pnpm exec playwright install chromium` once)
pnpm run formatter    # Prettier format src/
pnpm start            # Storybook dev server (localhost:6006)
pnpm run build-storybook  # Build Storybook static site
pnpm run dev:worker   # Cloudflare Workers local dev (Wrangler)
pnpm run deploy       # Deploy to production (Cloudflare Workers)
pnpm run preview      # Deploy to preview environment
```

Stories run as tests through the Storybook Vitest addon (`pnpm run test:stories`).

## Architecture

**Tech stack:** React 19 + TypeScript, Vite, MUI v7, React Router DOM v7, deployed to Cloudflare Workers via Wrangler. Hono handles edge routing in `src/server.tsx`.

**Feature-based structure:** Code is organized by domain feature under `src/`:

- `src/home/` — Home/landing page
- `src/blog/` — Blog listing and components
- `src/maze-creator/` — Maze generator with WebAssembly (Rust)
- `src/presentation/` — Shared UI primitives and components

Each feature follows a **container/presentation pattern**:
- `container/` — smart components with logic (`useGenerateProps`, state)
- `presentation/` — dumb components that only render props

**Routing** is defined in `src/App.tsx` using React Router DOM. The Cloudflare Worker entry (`src/server.tsx`) uses Hono to route requests to the React SPA.

**WebAssembly:** Shared Rust → WASM library in `wasm/` (one crate, one `pkg/`). Build with `cd wasm && wasm-pack build --target bundler --out-dir pkg`; import from `wasm/pkg/wasm.js`. The `vite-plugin-wasm` plugin handles bundling.
  - `wasm/src/maze/` — maze generation/canvas drawing for maze-creator (algorithms like Kruskal in `maze/algo/`)
  - `wasm/src/markdown.rs` — `markdown_to_html` via pulldown-cmark, kept in sync (version, options and the `speech` extension) with `backend/shared/src/markdown_converter.rs` so the editor preview matches published posts. Output is not sanitized.

**Storybook:** Stories live alongside components as `*.stories.tsx`. The Storybook vitest addon is used for component-level testing.
