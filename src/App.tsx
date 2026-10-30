import { useState, useRef, useEffect, lazy, Suspense, useCallback, useMemo } from "react";

// Validate and register the complete cross-renderer pattern catalog at startup.
import "./data/patternManifest";
import { createShortcutKeyMap } from "./core/commands";
import { useTextureEditor } from "./core/state/useTextureEditor";
import { useEditorState, WithEditorState } from "./core/state/editorStore";
import { useSmartRandomize } from "./features/genetics/useSmartRandomize";
import { useExportManager } from "./features/export/useExportManager";
import { useHotkeys } from "./shared/hooks/useHotkeys";
import { matchesMediaQuery, useMediaQuery } from "./shared/hooks/useMediaQuery";
import { useModalFocus } from "./shared/hooks/useModalFocus";

import { TextureCanvas } from "./features/texture-canvas/TextureCanvas";
import type { CanvasRenderer } from "./lib/three/rendererFactory";
import { DragDropOverlay } from "./shared/ui/DragDropOverlay";
import { ToastContainer } from "./shared/ui/Toast";
import { ErrorBoundary } from "./shared/components/ErrorBoundary";
import { collectStateObjectUrls, syncLiveObjectUrls } from "./shared/utils/objectUrls";
import { ingestUserFile } from "./shared/utils/ingest";
import { WorkbenchLayout } from "./features/workbench/WorkbenchLayout";
import type { CreationStageId } from "./features/controls-panel/CreationPanel";
import type { AppState } from "./core/types/types";

// Lazy-loaded modals (loaded on demand)
const SettingsModal = lazy(() =>
  import("./features/settings-modal/SettingsModal").then((m) => ({ default: m.SettingsModal })),
);
const CodeViewerModal = lazy(() =>
  import("./features/ui/CodeViewerModal").then((m) => ({ default: m.CodeViewerModal })),
);
const ShortcutsModal = lazy(() =>
  import("./features/ui/ShortcutsModal").then((m) => ({ default: m.ShortcutsModal })),
);
const VariationsModal = lazy(() =>
  import("./features/genetics/VariationsModal").then((m) => ({ default: m.VariationsModal })),
);

export default function App() {
  const { store, history, actions: editorActions, userPresets, toasts } = useTextureEditor();
  // The shell reads only session flags; panels and canvas subscribe to the document.
  const isFullscreen = useEditorState(store, (state) => state.isFullscreen);
  const isSettingsOpen = useEditorState(store, (state) => state.isSettingsOpen);
  const isCodeOpen = useEditorState(store, (state) => state.isCodeOpen);
  const isShortcutsOpen = useEditorState(store, (state) => state.isShortcutsOpen);

  // New Modular Export Hook
  const {
    isGenerating,
    progress,
    activeTaskName,
    generateSpriteSheet,
    generateGif,
    generateHighResImage,
    downloadAllMaps,
    recordVideo,
    generateHtml,
    generateGlb,
  } = useExportManager(store.get, {
    onSuccess: (msg) => editorActions.addToast("success", msg),
    onError: (msg) => editorActions.addToast("error", msg),
  });

  const { randomize, isRandomizing } = useSmartRandomize(
    store,
    editorActions.adoptVariant,
    isGenerating,
  );
  const actions = useMemo(() => ({ ...editorActions, randomize }), [editorActions, randomize]);

  const [gl, setGl] = useState<CanvasRenderer | null>(null);

  // Layout State
  const isCompactWorkbench = useMediaQuery("(max-width: 1279px)");
  const [showPanel, setShowPanel] = useState(() => !matchesMediaQuery("(max-width: 1279px)"));
  const [activeStage, setActiveStage] = useState<CreationStageId>("start");
  const [evolveBase, setEvolveBase] = useState<AppState | null>(null);
  const ownedObjectUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const syncUrls = () => {
      const currentUrls = collectStateObjectUrls(store.get());
      syncLiveObjectUrls(ownedObjectUrlsRef.current, currentUrls);
      ownedObjectUrlsRef.current = currentUrls;
    };
    syncUrls();
    return store.subscribe(syncUrls);
  }, [store]);

  const appContainerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setShowPanel(!isCompactWorkbench);
  }, [isCompactWorkbench]);

  const closeCompactPanel = useCallback(() => {
    if (isCompactWorkbench) setShowPanel(false);
  }, [isCompactWorkbench]);

  const togglePanel = useCallback(() => setShowPanel((current) => !current), []);

  const openExport = useCallback(() => {
    setActiveStage("export");
    setShowPanel(true);
  }, []);

  const openEvolve = useCallback(() => {
    if (!isGenerating) setEvolveBase(store.get());
  }, [isGenerating, store]);

  useModalFocus({
    isOpen: isCompactWorkbench && showPanel,
    containerRef: panelRef,
    onClose: closeCompactPanel,
  });

  // Hotkeys
  useHotkeys(
    createShortcutKeyMap({
      undo: history.undo,
      redo: history.redo,
      "toggle-animation": () => {
        if (!isSettingsOpen && !isCodeOpen && !isShortcutsOpen) {
          actions.updateState({ animate: !store.get().animate });
        }
      },
      randomize,
      evolve: openEvolve,
      "toggle-panels": togglePanel,
      "show-shortcuts": () => actions.updateState({ isShortcutsOpen: true }),
      "exit-fullscreen": isFullscreen
        ? () => actions.updateState({ isFullscreen: false })
        : undefined,
    }),
  );

  const handleDropJson = (file: File) => actions.importPresets(file);
  const handleDropImage = (file: File) => {
    const outcome = ingestUserFile(file, store.get());
    if (outcome.ok && outcome.patch && Object.keys(outcome.patch).length > 0) {
      actions.updateState(outcome.patch);
    }
    actions.addToast(outcome.toast.type, outcome.toast.message);
  };
  const handleDropUnknown = (file: File) => {
    const outcome = ingestUserFile(file, store.get());
    actions.addToast(outcome.toast.type, outcome.toast.message);
  };

  const canvas = (
    <ErrorBoundary>
      <WithEditorState store={store}>
        {(state) => (
          <TextureCanvas appState={state} setGlRef={setGl} updateState={actions.updateState} />
        )}
      </WithEditorState>
    </ErrorBoundary>
  );

  if (isFullscreen) {
    return (
      <ErrorBoundary>
        <div className="fixed inset-0 z-50 h-full w-full bg-black">
          {canvas}
          <div className="pointer-events-auto absolute top-4 right-4 z-50 flex items-center gap-2">
            <WithEditorState store={store}>
              {(state) => (
                <button
                  type="button"
                  aria-label={state.animate ? "Pause animation" : "Play animation"}
                  onClick={() => actions.updateState({ animate: !state.animate })}
                  className="rounded border border-white/10 bg-black/50 p-2 text-xs font-bold text-white backdrop-blur-md hover:bg-white/20"
                >
                  {state.animate ? "Pause" : "Play"}
                </button>
              )}
            </WithEditorState>
            <button
              type="button"
              aria-label="Undo"
              onClick={history.undo}
              disabled={!history.canUndo}
              className="rounded border border-white/10 bg-black/50 p-2 text-xs font-bold text-white backdrop-blur-md hover:bg-white/20 disabled:opacity-35"
            >
              Undo
            </button>
            <button
              type="button"
              aria-label="Keyboard shortcuts"
              onClick={() => actions.updateState({ isShortcutsOpen: true, isFullscreen: false })}
              className="rounded border border-white/10 bg-black/50 p-2 text-xs font-bold text-white backdrop-blur-md hover:bg-white/20"
            >
              Shortcuts
            </button>
            <button
              type="button"
              aria-label="Exit fullscreen"
              onClick={() => actions.updateState({ isFullscreen: false })}
              className="rounded border border-white/10 bg-black/50 p-2 text-white backdrop-blur-md hover:bg-white/20"
            >
              Exit Fullscreen (ESC)
            </button>
          </div>
          <ToastContainer toasts={toasts} onRemove={actions.removeToast} />
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div ref={appContainerRef}>
        <WorkbenchLayout
          store={store}
          userPresets={userPresets}
          actions={actions}
          history={history}
          isCompactWorkbench={isCompactWorkbench}
          showPanel={showPanel}
          panelRef={panelRef}
          onClosePanel={closeCompactPanel}
          togglePanel={togglePanel}
          activeStage={activeStage}
          onStageChange={setActiveStage}
          onEvolve={openEvolve}
          onExport={openExport}
          isRandomizing={isRandomizing}
          canvas={canvas}
          isGenerating={isGenerating}
          progress={progress}
          activeTaskName={activeTaskName ?? undefined}
          renderer={gl}
          exportActions={{
            onDownload: generateHighResImage,
            onSpriteSheet: generateSpriteSheet,
            onGifExport: generateGif,
            onVideoRecord: recordVideo,
            onHtmlExport: generateHtml,
            onGlbExport: generateGlb,
            onDownloadZip: downloadAllMaps,
          }}
        />

        {/* MODALS & OVERLAYS (lazy-loaded) */}
        <Suspense fallback={null}>
          {isSettingsOpen && (
            <WithEditorState store={store}>
              {(state) => (
                <SettingsModal
                  isOpen
                  onClose={() => actions.updateState({ isSettingsOpen: false })}
                  state={state}
                  updateSettings={(s) =>
                    actions.updateState({ settings: { ...state.settings, ...s } })
                  }
                />
              )}
            </WithEditorState>
          )}

          {isCodeOpen && (
            <CodeViewerModal
              isOpen
              onClose={() => actions.updateState({ isCodeOpen: false })}
              state={store.get()}
            />
          )}

          {evolveBase && (
            <VariationsModal
              base={evolveBase}
              onAdopt={(variant) => {
                actions.adoptVariant(variant);
                setEvolveBase(null);
              }}
              onClose={() => setEvolveBase(null)}
            />
          )}

          {isShortcutsOpen && (
            <ShortcutsModal
              isOpen
              onClose={() => actions.updateState({ isShortcutsOpen: false })}
            />
          )}
        </Suspense>

        <DragDropOverlay
          onDropJson={handleDropJson}
          onDropImage={handleDropImage}
          onDropUnknown={handleDropUnknown}
        />

        <ToastContainer toasts={toasts} onRemove={actions.removeToast} />
      </div>
    </ErrorBoundary>
  );
}
