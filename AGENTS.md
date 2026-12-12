# AGENTS.md — Shared Instructions for Coding Agents (AGY & Others)

Before making any changes in this repository, read:
1. [`CLAUDE.md`](./CLAUDE.md) — Current web-first architecture, asset path rules (`resolveAssetUrl`), Phase 5 video integration contract, and AGY ↔ Claude collaboration protocol.
2. [`PROJECT_PROGRESS.md`](./PROJECT_PROGRESS.md) — Single source of truth for project decisions, stage checklists, and the `[AGY]` / `[Claude]` session handoff log.

Always run `npm run validate:exams`, `npx tsc --noEmit`, `npx tsc -p tsconfig.app.json --noEmit`, and `npm run build` before committing or pushing to `origin/main`.
