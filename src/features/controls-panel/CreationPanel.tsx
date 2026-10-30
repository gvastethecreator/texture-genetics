import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as Icons from "lucide-react";
import {
  AppState,
  AnimationConfig,
  TextureType,
  UserPreset,
  ViewMode,
} from "../../core/types/types";
import { PRESETS } from "../../presets";
import { PatternLibrary } from "./components/PatternLibrary";
import { PatternPanel } from "./components/PatternPanel";
import { GeometryPanel } from "./components/GeometryPanel";
import { TransformPanel } from "./components/TransformPanel";
import { ColorPanel } from "./components/ColorPanel";
import { LayersPanel } from "./components/LayersPanel";
import { StickerPanel } from "./components/StickerPanel";
import { MaterialPanel } from "./components/MaterialPanel";
import { EnvironmentPanel } from "./components/EnvironmentPanel";
import { InteractivePanel } from "./components/InteractivePanel";
import { PostProcessPanel } from "./components/PostProcessPanel";
import { RetroEffectsPanel } from "./components/RetroEffectsPanel";
import { SceneFxPanel } from "./components/SceneFxPanel";
import { ExportPanel } from "./components/ExportPanel";

export const CREATION_STAGES = [
  { id: "start", label: "Start", hint: "Preset, blank or evolve" },
  { id: "shape", label: "Shape", hint: "Geometry and pattern" },
  { id: "color", label: "Color & Layers", hint: "Palette, layers, sticker" },
  { id: "material", label: "Material & Light", hint: "Surface and lighting" },
  { id: "effects", label: "Effects", hint: "Post FX and retro" },
  { id: "export", label: "Export", hint: "Maps, animation, 3D" },
] as const;

export type CreationStageId = (typeof CREATION_STAGES)[number]["id"];

export interface CreationExportActions {
  onDownload: (overrideViewMode?: ViewMode) => void;
  onSpriteSheet: () => void;
  onGifExport: () => void;
  onVideoRecord?: () => void;
  onHtmlExport: () => void;
  onGlbExport: () => void;
  onDownloadZip: () => void;
}

interface CreationPanelProps {
  state: AppState;
  userPresets: UserPreset[];
  actions: {
    updateState: (s: Partial<AppState>) => void;
    patchGroup: <K extends keyof AppState>(key: K, values: Partial<AppState[K]>) => void;
    updateParams: (p: Partial<AppState["params"]>) => void;
    updateParamAnimation: (key: string, config: AnimationConfig) => void;
    selectTexture: (t: TextureType) => void;
    randomize: () => void;
    randomizeParams: () => void;
    randomizePalette: () => void;
    randomizePatternSelection: () => void;
    loadPreset: (s: Partial<AppState>) => void;
    deleteUserPreset: (id: string) => void;
    resetState: () => void;
    exportPresets: () => void;
    importPresets: (file: File) => void;
    addToast: (type: "success" | "error" | "info", message: string) => void;
  };
  history: { commit: () => void };
  activeStage: CreationStageId;
  onStageChange: (stage: CreationStageId) => void;
  onEvolve: () => void;
  isGenerating?: boolean;
  exportActions: CreationExportActions;
}

/** Mounts its children only while open, so hidden power controls cost no renders. */
const Advanced: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-dashed border-white/10">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-gray-200"
      >
        <span className="flex items-center gap-2">
          <Icons.SlidersHorizontal size={12} /> Advanced · {label}
        </span>
        <Icons.ChevronDown size={14} className={open ? "rotate-180" : ""} />
      </button>
      {open && <div className="space-y-1 p-2 pt-0">{children}</div>}
    </div>
  );
};

const presetSwatches = (state: Partial<AppState>): string[] => {
  const palette = state.params?.palette?.filter((entry) => entry.enabled).map((e) => e.color);
  if (palette && palette.length > 0) return palette.slice(0, 5);
  return [state.params?.color1 ?? "#ffffff", state.params?.color2 ?? "#000000"];
};

const PresetCard: React.FC<{
  name: string;
  swatches: string[];
  onApply: () => void;
  onDelete?: () => void;
}> = ({ name, swatches, onApply, onDelete }) => (
  <div className="group relative">
    <button
      type="button"
      onClick={onApply}
      aria-label={`Apply preset ${name}`}
      className="flex w-full flex-col overflow-hidden rounded-lg border border-white/5 bg-[#0d0d0d] text-left transition-colors hover:border-white/30"
    >
      <span className="flex h-7 w-full">
        {swatches.map((color, index) => (
          <span key={`${color}-${index}`} className="flex-1" style={{ background: color }} />
        ))}
      </span>
      <span className="truncate px-2 py-1.5 text-[10px] font-bold text-gray-300">{name}</span>
    </button>
    {onDelete && (
      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete preset ${name}`}
        className="absolute top-1 right-1 rounded bg-black/70 p-0.5 text-gray-400 opacity-0 group-hover:opacity-100 hover:text-red-400 focus-visible:opacity-100"
      >
        <Icons.X size={12} />
      </button>
    )}
  </div>
);

const StartStage: React.FC<{
  userPresets: UserPreset[];
  actions: CreationPanelProps["actions"];
  onEvolve: () => void;
}> = ({ userPresets, actions, onEvolve }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const grouped = useMemo(() => {
    const groups = new Map<string, typeof PRESETS>();
    for (const preset of PRESETS) {
      groups.set(preset.category, [...(groups.get(preset.category) ?? []), preset]);
    }
    return [...groups.entries()];
  }, []);

  const startBlank = () => {
    if (!window.confirm("Start from a blank texture? Current settings will be replaced.")) return;
    actions.resetState();
    actions.addToast("info", "Blank texture — Undo with Ctrl/⌘+Z");
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            { label: "Blank", icon: Icons.Square, onClick: startBlank },
            { label: "Surprise", icon: Icons.Shuffle, onClick: actions.randomize },
            { label: "Evolve", icon: Icons.Dna, onClick: onEvolve },
          ] as const
        ).map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-white/10 bg-[#141414] py-3 text-[10px] font-bold uppercase tracking-wider text-gray-300 hover:border-white/40 hover:text-white"
          >
            <item.icon size={16} />
            {item.label}
          </button>
        ))}
      </div>

      {userPresets.length > 0 && (
        <section aria-label="My presets" className="space-y-2">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
            My presets
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {userPresets.map((preset) => (
              <PresetCard
                key={preset.id}
                name={preset.name}
                swatches={presetSwatches(preset.state)}
                onApply={() => actions.loadPreset(preset.state)}
                onDelete={() => {
                  if (window.confirm(`Delete preset "${preset.name}"?`)) {
                    actions.deleteUserPreset(preset.id);
                  }
                }}
              />
            ))}
          </div>
        </section>
      )}

      {grouped.map(([category, presets]) => (
        <section key={category} aria-label={`${category} presets`} className="space-y-2">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
            {category}
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {presets.map((preset) => (
              <PresetCard
                key={preset.name}
                name={preset.name}
                swatches={presetSwatches(preset.state)}
                onApply={() => actions.loadPreset(preset.state)}
              />
            ))}
          </div>
        </section>
      ))}

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) actions.importPresets(file);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 py-2 text-[10px] font-bold uppercase tracking-wider text-gray-400 hover:text-white"
      >
        <Icons.FolderOpen size={14} /> Open project file
      </button>
    </div>
  );
};

export const CreationPanel: React.FC<CreationPanelProps> = memo(
  ({
    state,
    userPresets,
    actions,
    history,
    activeStage,
    onStageChange,
    onEvolve,
    isGenerating,
    exportActions,
  }) => {
    const stateRef = useRef(state);
    stateRef.current = state;
    const getDocument = useCallback(() => stateRef.current, []);
    const activeIndex = CREATION_STAGES.findIndex((stage) => stage.id === activeStage);

    useEffect(() => {
      document.getElementById(`stage-${activeStage}`)?.scrollIntoView?.({ block: "start" });
    }, [activeStage]);
    const patch = actions.patchGroup;
    const commit = history.commit;

    const updateBalance = useCallback(
      (key: keyof AppState["colorBalance"], val: number | object, channel?: "r" | "g" | "b") => {
        const balance = stateRef.current.colorBalance;
        if (channel && typeof val === "number") {
          const groupKey = key as "shadows" | "midtones" | "highlights";
          actions.updateState({
            colorBalance: { ...balance, [groupKey]: { ...balance[groupKey], [channel]: val } },
          });
        } else {
          actions.updateState({ colorBalance: { ...balance, [key]: val } });
        }
      },
      [actions],
    );

    const renderStage = (stage: CreationStageId) => {
      switch (stage) {
        case "start":
          return <StartStage userPresets={userPresets} actions={actions} onEvolve={onEvolve} />;
        case "shape":
          return (
            <>
              <GeometryPanel
                state={state}
                updateStateGroup={patch}
                onChangeState={actions.updateState}
                onCommit={commit}
                onToast={actions.addToast}
              />
              <PatternLibrary
                currentType={state.textureType}
                onSelect={actions.selectTexture}
                onRandom={actions.randomizePatternSelection}
              />
              <PatternPanel
                state={state}
                onChangeParams={actions.updateParams}
                onChangeState={actions.updateState}
                onUpdateAnim={actions.updateParamAnimation}
                onCommit={commit}
                onRandom={actions.randomizeParams}
              />
              <Advanced label="Transform & tiling">
                <TransformPanel
                  state={state}
                  onChangeState={actions.updateState}
                  updateStateGroup={patch}
                  onCommit={commit}
                  onUpdateAnim={actions.updateParamAnimation}
                />
              </Advanced>
            </>
          );
        case "color":
          return (
            <>
              <ColorPanel
                state={state}
                onChangeParams={actions.updateParams}
                updateStateGroup={patch}
                updateBalance={updateBalance}
                onCommit={commit}
                onUpdateAnim={actions.updateParamAnimation}
                onRandom={actions.randomizePalette}
              />
              <LayersPanel
                state={state}
                updateStateGroup={patch}
                onCommit={commit}
                onUpdateAnim={actions.updateParamAnimation}
                onToast={actions.addToast}
              />
              <Advanced label="Sticker overlay">
                <StickerPanel
                  state={state}
                  updateStateGroup={patch}
                  onCommit={commit}
                  onToast={actions.addToast}
                />
              </Advanced>
            </>
          );
        case "material":
          return (
            <>
              <MaterialPanel
                state={state}
                updateStateGroup={patch}
                onCommit={commit}
                onUpdateAnim={actions.updateParamAnimation}
              />
              <EnvironmentPanel state={state} updateStateGroup={patch} onCommit={commit} />
              <Advanced label="Mouse interaction">
                <InteractivePanel state={state} updateStateGroup={patch} onCommit={commit} />
              </Advanced>
            </>
          );
        case "effects":
          return (
            <>
              <PostProcessPanel
                state={state}
                updateStateGroup={patch}
                onCommit={commit}
                onUpdateAnim={actions.updateParamAnimation}
              />
              <RetroEffectsPanel
                state={state}
                updateStateGroup={patch}
                onCommit={commit}
                onUpdateAnim={actions.updateParamAnimation}
              />
              <Advanced label="Viewport lens FX">
                <SceneFxPanel state={state} updateStateGroup={patch} onCommit={commit} />
              </Advanced>
            </>
          );
        case "export":
          return (
            <ExportPanel
              state={state}
              updateStateGroup={patch}
              isGenerating={isGenerating}
              onCommit={commit}
              onChangeState={actions.updateState}
              exportPresets={actions.exportPresets}
              getDocument={getDocument}
              {...exportActions}
            />
          );
      }
    };

    return (
      <div className="flex h-full flex-col bg-panel">
        <nav aria-label="Creation stages" className="border-b border-border bg-[#0a0a0a] p-3">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">
              Step {activeIndex + 1} of {CREATION_STAGES.length}
            </span>
            <span className="text-[11px] font-bold text-white">
              {CREATION_STAGES[activeIndex].label}
            </span>
          </div>
          <ol className="flex gap-1">
            {CREATION_STAGES.map((stage, index) => (
              <li key={stage.id} className="flex-1">
                <button
                  type="button"
                  onClick={() => onStageChange(stage.id)}
                  aria-label={`Go to ${stage.label} stage`}
                  aria-current={stage.id === activeStage ? "step" : undefined}
                  title={stage.label}
                  className={`h-1.5 w-full rounded-full transition-colors ${index < activeIndex ? "bg-gray-400" : index === activeIndex ? "bg-white" : "bg-white/10 hover:bg-white/25"}`}
                />
              </li>
            ))}
          </ol>
        </nav>

        <div
          className="flex-1 space-y-2 overflow-x-hidden overflow-y-auto p-3 pb-24 scrollbar-thin md:pb-6"
          style={{ overscrollBehavior: "contain" }}
        >
          {CREATION_STAGES.map((stage, index) => {
            const isActive = stage.id === activeStage;
            const next = CREATION_STAGES[index + 1];
            return (
              <section
                key={stage.id}
                aria-labelledby={`stage-${stage.id}`}
                className={`rounded-lg border ${isActive ? "border-white/15 bg-[#0c0c0c]" : "border-white/5"}`}
              >
                <h2>
                  <button
                    id={`stage-${stage.id}`}
                    type="button"
                    aria-expanded={isActive}
                    onClick={() => onStageChange(stage.id)}
                    className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-black ${isActive ? "bg-white text-black" : index < activeIndex ? "bg-gray-600 text-black" : "border border-white/15 text-gray-500"}`}
                    >
                      {index < activeIndex ? <Icons.Check size={12} /> : index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-[11px] font-black uppercase tracking-widest ${isActive ? "text-white" : "text-gray-400"}`}
                      >
                        {stage.label}
                      </span>
                      <span className="block truncate text-[10px] text-gray-500">{stage.hint}</span>
                    </span>
                    <Icons.ChevronDown
                      size={14}
                      className={`text-gray-500 ${isActive ? "rotate-180" : ""}`}
                    />
                  </button>
                </h2>
                {isActive && (
                  <div className="space-y-2 px-2 pb-3">
                    {renderStage(stage.id)}
                    {next && (
                      <button
                        type="button"
                        onClick={() => onStageChange(next.id)}
                        className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-white py-2 text-[10px] font-black uppercase tracking-widest text-black hover:bg-gray-200"
                      >
                        Next: {next.label} <Icons.ArrowRight size={12} />
                      </button>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    );
  },
);
