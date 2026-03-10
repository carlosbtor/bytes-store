# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev        # Start development server at http://localhost:3000
pnpm build      # Production build
pnpm start      # Run production server
pnpm lint       # Run ESLint
```

## Architecture

This is a **Next.js 16 App Router** project (React 19, TypeScript strict mode) scaffolded as a mobile store.

- `app/` — App Router root. `layout.tsx` defines the shell (Geist fonts, global CSS). `page.tsx` is the home route.
- `app/globals.css` — Tailwind v4 entry (`@import "tailwindcss"`). CSS variables for `--background`/`--foreground` with dark mode via `prefers-color-scheme`. Theme tokens exposed via `@theme inline`.
- `public/` — Static assets served at `/`.

**Path alias:** `@/*` maps to the project root (e.g., `@/app/components/Foo`).

**Styling:** Tailwind CSS v4 (configured via PostCSS in `postcss.config.mjs`). No `tailwind.config.js` — v4 uses CSS-first configuration in `globals.css`.

**No tests** are configured yet.
