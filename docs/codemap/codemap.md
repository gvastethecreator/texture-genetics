# Code map: texture-genetics

Generated: 2026-10-30T18:00:34Z | Commit: `9954301dbbe2` | Schema: 2
Generation: `63cbd64b78b6444ba66c5024921fce520a3968cd564e3db6ec45ab9003661e1e`
Scope: . | Inventory: working-tree
Nodes: 197 | Edges: 956 | Flows: 0

## Coverage

- Analysis: **partial**; 171 analyzed of 177 included files.
- Configuration files: 1; omitted untracked files: 0.
- Unresolved references and analysis limits: 346.
- Static references and call paths do not prove runtime execution or test coverage.

## Modules

- `external:javascript:@react-three/drei` | external | External | callers: src/features/texture-canvas/TextureCanvas.tsx, src/features/texture-canvas/components/InfiniteGrid.tsx, src/features/texture-canvas/components/SceneLighting.tsx, src/features/texture-canvas/components/StageFloor.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:@react-three/fiber` | external | External | callers: src/features/texture-canvas/TextureCanvas.tsx, src/features/texture-canvas/TextureCanvas.tsx, src/features/texture-canvas/components/CameraRig.tsx, src/features/texture-canvas/components/CameraRig.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:@react-three/postprocessing` | external | External | callers: src/features/texture-canvas/components/SceneEffects.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:@tailwindcss/vite` | external | External | callers: vite.config.ts, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:@testing-library/jest-dom` | external | External | callers: src/__tests__/setup.ts | callees: none | tests: 1 | entry: none
- `external:javascript:@testing-library/react` | external | External | callers: src/__tests__/core/state/historyBlobUndo.test.ts, src/__tests__/core/state/historyBlobUndo.test.ts, src/__tests__/core/state/useAppState.test.ts, src/__tests__/core/state/useAppState.test.ts | callees: none | tests: 18 | entry: none
- `external:javascript:@vitejs/plugin-react` | external | External | callers: vite.config.ts, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:idb-keyval` | external | External | callers: src/core/state/usePresetManager.ts, src/core/state/usePresetManager.ts, src/core/state/useStorage.ts, src/core/state/useStorage.ts | callees: none | tests: 0 | entry: none
- `external:javascript:jszip` | external | External | callers: src/features/export/strategies/zipStrategy.ts | callees: none | tests: 0 | entry: none
- `external:javascript:lucide-react` | external | External | callers: src/__tests__/shared/ui/ElementsAccessibility.test.tsx, src/core/types/types.ts, src/data/patternManifest.ts, src/data/textureData.ts | callees: none | tests: 1 | entry: none
- `external:javascript:modern-gif` | external | External | callers: src/features/export/strategies/gifStrategy.ts, src/features/export/strategies/gifStrategy.ts | callees: none | tests: 0 | entry: none
- `external:javascript:node:child_process` | external | External | callers: scripts/run-with-log.mjs, scripts/run-with-log.mjs | callees: none | tests: 0 | entry: none
- `external:javascript:node:fs` | external | External | callers: scripts/check-build-budget.mjs, scripts/check-build-budget.mjs, scripts/clean.mjs, scripts/clean.mjs | callees: none | tests: 0 | entry: none
- `external:javascript:node:path` | external | External | callers: scripts/check-build-budget.mjs, scripts/check-build-budget.mjs, scripts/clean.mjs, scripts/clean.mjs | callees: none | tests: 0 | entry: none
- `external:javascript:node:url` | external | External | callers: vite.config.ts, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:postprocessing` | external | External | callers: src/features/texture-canvas/components/SceneEffects.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:react` | external | External | callers: index.tsx, src/App.tsx, src/App.tsx, src/__tests__/shared/hooks/useModalFocus.test.tsx | callees: none | tests: 1 | entry: none
- `external:javascript:react-colorful` | external | External | callers: src/features/controls-panel/components/ColorPanel.tsx, src/shared/ui/ColorPicker.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:react-dom` | external | External | callers: index.tsx, src/shared/ui/ColorPicker.tsx, src/shared/ui/ColorPicker.tsx, src/shared/ui/Elements.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:three` | external | External | callers: src/__tests__/lib/rendering/stateProjection.test.ts, src/core/logic/randomizer.ts, src/features/export/core/exportAssets.ts, src/features/export/core/offscreen.ts | callees: none | tests: 1 | entry: none
- Showing 20 of 197 nodes. Query `impact --module <path>` or open the HTML hierarchy for the rest.

## Edges

- `index.tsx` -> `external:javascript:react` | imports
- `index.tsx` -> `external:javascript:react-dom` | imports
- `index.tsx` -> `src/App.tsx` | imports
- `scripts/check-build-budget.mjs` -> `external:javascript:node:fs` | calls
- `scripts/check-build-budget.mjs` -> `external:javascript:node:fs` | imports
- `scripts/check-build-budget.mjs` -> `external:javascript:node:path` | calls
- `scripts/check-build-budget.mjs` -> `external:javascript:node:path` | imports
- `scripts/clean.mjs` -> `external:javascript:node:fs` | calls
- `scripts/clean.mjs` -> `external:javascript:node:fs` | imports
- `scripts/clean.mjs` -> `external:javascript:node:path` | calls
- `scripts/clean.mjs` -> `external:javascript:node:path` | imports
- `scripts/run-with-log.mjs` -> `external:javascript:node:child_process` | calls
- `scripts/run-with-log.mjs` -> `external:javascript:node:child_process` | imports
- `scripts/run-with-log.mjs` -> `external:javascript:node:fs` | calls
- `scripts/run-with-log.mjs` -> `external:javascript:node:fs` | imports
- `scripts/run-with-log.mjs` -> `external:javascript:node:path` | calls
- `scripts/run-with-log.mjs` -> `external:javascript:node:path` | imports
- `src/App.tsx` -> `external:javascript:react` | calls
- `src/App.tsx` -> `external:javascript:react` | imports
- `src/App.tsx` -> `src/core/commands.ts` | calls
- `src/App.tsx` -> `src/core/commands.ts` | imports
- `src/App.tsx` -> `src/core/state/useTextureEditor.ts` | calls
- `src/App.tsx` -> `src/core/state/useTextureEditor.ts` | imports
- `src/App.tsx` -> `src/core/types/types.ts` | imports (type only)
- `src/App.tsx` -> `src/data/patternManifest.ts` | imports
- `src/App.tsx` -> `src/features/controls-panel/CreationPanel.tsx` | imports (type only)
- `src/App.tsx` -> `src/features/export/useExportManager.ts` | calls
- `src/App.tsx` -> `src/features/export/useExportManager.ts` | imports
- `src/App.tsx` -> `src/features/genetics/VariationsModal.tsx` | imports
- `src/App.tsx` -> `src/features/settings-modal/SettingsModal.tsx` | imports
- `src/App.tsx` -> `src/features/texture-canvas/TextureCanvas.tsx` | imports
- `src/App.tsx` -> `src/features/ui/CodeViewerModal.tsx` | imports
- `src/App.tsx` -> `src/features/ui/ShortcutsModal.tsx` | imports
- `src/App.tsx` -> `src/features/workbench/WorkbenchLayout.tsx` | imports
- `src/App.tsx` -> `src/lib/three/rendererFactory.ts` | imports (type only)
- `src/App.tsx` -> `src/shared/components/ErrorBoundary.tsx` | imports
- `src/App.tsx` -> `src/shared/hooks/useHotkeys.ts` | calls
- `src/App.tsx` -> `src/shared/hooks/useHotkeys.ts` | imports
- `src/App.tsx` -> `src/shared/hooks/useMediaQuery.ts` | calls
- `src/App.tsx` -> `src/shared/hooks/useMediaQuery.ts` | imports
- `src/App.tsx` -> `src/shared/hooks/useModalFocus.ts` | calls
- `src/App.tsx` -> `src/shared/hooks/useModalFocus.ts` | imports
- `src/App.tsx` -> `src/shared/ui/DragDropOverlay.tsx` | imports
- `src/App.tsx` -> `src/shared/ui/Toast.tsx` | imports
- `src/App.tsx` -> `src/shared/utils/ingest.ts` | calls
- `src/App.tsx` -> `src/shared/utils/ingest.ts` | imports
- `src/App.tsx` -> `src/shared/utils/objectUrls.ts` | calls
- `src/App.tsx` -> `src/shared/utils/objectUrls.ts` | imports
- `src/__tests__/core/commands.test.ts` -> `external:javascript:vitest` | calls
- `src/__tests__/core/commands.test.ts` -> `external:javascript:vitest` | imports
- Showing 50 of 956 edges; JSON contains every edge and its evidence.

## Unknown

- `index.tsx:4`: unresolved-local-import (./src/index.css)
- `index.tsx:11`: object-member-call-not-resolved (ReactDOM)
- `src/__tests__/core/commands.test.ts:6`: object-member-call-not-resolved (APP_SHORTCUTS)
- `src/__tests__/core/commands.test.ts:11`: object-member-call-not-resolved (vi)
- `src/__tests__/core/state/historyBlobUndo.test.ts:19`: object-member-call-not-resolved (vi)
- `src/__tests__/core/state/presetFile.test.ts:59`: object-member-call-not-resolved (it)
- `src/__tests__/core/state/useAppState.test.ts:7`: object-member-call-not-resolved (vi)
- `src/__tests__/core/state/useAppState.test.ts:8`: object-member-call-not-resolved (vi)
- `src/__tests__/core/state/useAppState.test.ts:9`: object-member-call-not-resolved (vi)
- `src/__tests__/core/state/useAppState.test.ts:10`: object-member-call-not-resolved (vi)
- `src/__tests__/core/state/useAppState.test.ts:15`: object-member-call-not-resolved (vi)
- `src/__tests__/core/state/useAppState.test.ts:33`: object-member-call-not-resolved (vi)

## Flows

- no source-backed call path from a recognized trigger

## Architecture changes

- Nodes: +197 / -0; edges: +956 / -0.
- Boundary changes: 0; new cycles: 0.

## Read next

- Use `status` before relying on this generation.
- Use `impact --changed` for possible impact and related test evidence.
- Use `diff --before <model> --after <model>` for architecture changes.
