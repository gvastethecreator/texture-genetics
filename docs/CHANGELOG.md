# Changelog

## 2026-10-30 — guided creation flow and audit

- Replaced the two side columns and their tabs with one left panel of six ordered stages and a step indicator. Export is always one click away in the top bar.
- Added Evolve: eight rendered mutations of the current texture; adopt one or breed the next generation from it.
- Moved geometry from the canvas toolbar into Shape, resolution and format from Settings into Export, and Domain Warp, Detail and Seed from Post FX into Pattern. Viewport-only lens effects now sit under Effects, Advanced.
- Fixed undo skipping steps after pattern picks, random actions and presets; sticker sliders that did not update the preview; base-layer sliders that recompiled the shader on every tick; Pattern Reset wiping the palette; category clicks replacing the pattern.
- Audit: `docs/AUDIT-2026-10-30.md`.

## 2026-09-01 — repository metadata

Trimmed live docs to setup, changelog, contributing, and security pages. Moved operator notes out of the tracked tree.

## 2026-08-28 — tune-up and docs pass

Aligned package manager and CI; reordered tasks; refreshed live docs.

## 2026-08-15 — public project maintenance

- Updated pnpm to 11.21.0 and pinned `nanoid` 3.3.18 to resolve GHSA-2v37-7h3g-55p8.
- Pinned GitHub Actions, expanded validation to Ubuntu and Windows, and refreshed the Pages workflow.
- Added an adaptive project header, Shieldcn badges, sponsor metadata, contribution guidance, and four real product captures.
- Verified the English production app at desktop and mobile widths with a live WebGL canvas.

## 2026-08-12 — dependency and postprocessing maintenance

- Updated `@react-three/postprocessing`, `@testing-library/jest-dom`, `lucide-react`, `oxlint`, and `oxfmt`.
- Updated the `undici` override to 8.10.0.
- Migrated `SceneEffects` to current postprocessing props and removed unsupported options.
- Kept existing dirty WIP and historical evidence untouched.
