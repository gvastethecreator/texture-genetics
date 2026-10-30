import React, { memo } from "react";
import {
  Menu,
  Layers,
  Undo2,
  Redo2,
  Shuffle,
  Save,
  Grid3X3,
  Keyboard,
  Settings2,
  Dna,
  Download,
} from "lucide-react";
import { AppState, UserPreset } from "../../core/types/types";
import { APP_NAME } from "../../core/constants";

interface HeaderProps {
  gridOverlay: boolean;
  userPresets: UserPreset[];
  actions: {
    updateState: (s: Partial<AppState>) => void;
    randomize: () => void;
    saveUserPreset: (name: string) => void | Promise<string | undefined>;
    addToast: (type: "success" | "error" | "info", message: string) => void;
  };
  history: {
    canUndo: boolean;
    canRedo: boolean;
    undo: () => void;
    redo: () => void;
  };
  toggleLeftPanel: () => void;
  leftPanelOpen: boolean;
  onEvolve: () => void;
  onExport: () => void;
  isRandomizing?: boolean;
}

export const Header: React.FC<HeaderProps> = memo(
  ({
    gridOverlay,
    userPresets,
    actions,
    history,
    toggleLeftPanel,
    leftPanelOpen,
    onEvolve,
    onExport,
    isRandomizing = false,
  }) => {
    const btnClass =
      "h-8 w-8 flex items-center justify-center rounded-lg bg-[#151515] border border-white/5 text-gray-400 shadow-tactile hover:bg-[#202020] hover:text-white hover:shadow-tactile-hover active:shadow-tactile-active active:translate-y-px transition-[color,background-color,box-shadow,transform] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 disabled:cursor-not-allowed disabled:opacity-35";

    return (
      <header className="relative z-50 grid h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center border-b border-white/5 bg-bg/95 px-2 shadow-lg select-none sm:px-4 supports-[backdrop-filter]:bg-bg/80 supports-[backdrop-filter]:backdrop-blur-md">
        {/* LEFT: Branding & History */}
        <div className="flex min-w-0 items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={toggleLeftPanel}
            aria-label={leftPanelOpen ? "Close texture tools" : "Open texture tools"}
            aria-controls="texture-tools-panel"
            aria-expanded={leftPanelOpen}
            className="flex h-9 items-center gap-1.5 rounded-lg px-2 text-gray-300 hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80 xl:hidden"
          >
            <Menu size={20} />
            <span className="hidden text-[10px] font-bold uppercase tracking-wider md:inline">
              Tools
            </span>
          </button>

          <div className="mr-1 hidden items-center gap-3 sm:flex sm:mr-2 group cursor-default">
            <div className="w-8 h-8 bg-linear-to-br from-white to-gray-400 rounded-lg flex items-center justify-center shadow-glow-sm group-hover:shadow-glow-md transition-shadow">
              <Layers size={18} className="text-black" />
            </div>
            <div className="flex flex-col">
              <span className="hidden md:block text-sm font-black text-transparent bg-clip-text bg-linear-to-r from-white to-gray-400 tracking-widest uppercase">
                {APP_NAME}
              </span>
              <span className="text-[9px] font-mono text-gray-500 tracking-wide">
                v{__APP_VERSION__}
              </span>
            </div>
          </div>

          <div className="mx-1 hidden h-8 w-px bg-white/10 lg:block" />

          <div className="flex gap-1 sm:gap-2">
            <button
              type="button"
              onClick={history.undo}
              disabled={!history.canUndo}
              className={btnClass}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
            >
              <Undo2 size={16} />
            </button>
            <button
              type="button"
              onClick={history.redo}
              disabled={!history.canRedo}
              className={btnClass}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
            >
              <Redo2 size={16} />
            </button>
          </div>
        </div>

        {/* CENTER: Genetics */}
        <div className="mx-1 flex min-w-0 items-center justify-center gap-1 sm:mx-3 sm:gap-2">
          <button
            type="button"
            onClick={onEvolve}
            className="flex h-8 items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 text-gray-100 transition-colors hover:bg-white/20"
            title="Mutate into variations (E)"
            aria-label="Evolve variations"
          >
            <Dna size={14} />
            <span className="hidden text-[10px] font-bold tracking-wider sm:inline">EVOLVE</span>
          </button>
          <button
            type="button"
            onClick={actions.randomize}
            disabled={isRandomizing}
            aria-busy={isRandomizing}
            className="group flex h-8 items-center gap-2 rounded-lg border border-black/60 bg-metal-gradient px-3 text-gray-200 shadow-tactile transition-[color,box-shadow,transform] hover:text-white hover:shadow-tactile-hover active:translate-y-px active:shadow-tactile-active"
            title="Smart Randomize (R)"
            aria-label="Randomize texture"
          >
            <Shuffle
              size={14}
              className={`transition-transform duration-500 group-hover:rotate-180 ${isRandomizing ? "animate-spin motion-reduce:animate-none" : ""}`}
            />
            <span className="hidden text-[10px] font-bold tracking-wider sm:inline">RANDOM</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const entered = window.prompt("Name this preset", "New Preset");
              if (entered == null) return;
              const trimmed = entered.trim();
              if (!trimmed) {
                actions.addToast("error", "Preset name cannot be blank");
                return;
              }
              const used = new Set(userPresets.map((preset) => preset.name));
              let uniqueName = trimmed;
              let suffix = 2;
              while (used.has(uniqueName)) {
                uniqueName = `${trimmed} ${suffix}`;
                suffix += 1;
              }
              if (uniqueName !== trimmed) {
                actions.addToast("info", `Saved as ${uniqueName}`);
              }
              void actions.saveUserPreset(uniqueName);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/5 bg-[#151515] text-gray-400 shadow-tactile transition-[color,box-shadow,transform] hover:text-green-400 hover:shadow-tactile-hover active:translate-y-px"
            title="Save Preset"
            aria-label="Save preset"
          >
            <Save size={14} />
          </button>
        </div>

        {/* RIGHT: Global Settings */}
        <div className="flex items-center gap-1 sm:gap-2 lg:gap-3">
          <button
            type="button"
            onClick={() => actions.updateState({ gridOverlay: !gridOverlay })}
            className={`hidden h-9 items-center gap-2 rounded-lg border px-3 transition-[color,background-color,box-shadow,transform] active:translate-y-px xl:flex ${gridOverlay ? "bg-linear-to-b from-gray-200 to-gray-400 text-black border-white shadow-glow-sm" : "bg-[#151515] border-white/5 text-gray-500 hover:text-gray-200 shadow-tactile"}`}
            aria-pressed={gridOverlay}
          >
            <Grid3X3 size={14} />
            <span className="text-[10px] font-bold">GRID</span>
          </button>

          <div className="mx-1 hidden h-8 w-px bg-white/10 lg:block" />

          <button
            type="button"
            onClick={() => actions.updateState({ isShortcutsOpen: true })}
            className={btnClass}
            title="Keyboard Shortcuts"
            aria-label="Keyboard shortcuts"
          >
            <Keyboard size={16} />
          </button>

          <button
            type="button"
            onClick={() => actions.updateState({ isSettingsOpen: true })}
            className={btnClass}
            title="Global Settings"
            aria-label="Global settings"
          >
            <Settings2 size={16} />
          </button>

          <button
            type="button"
            onClick={onExport}
            className="ml-1 flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-black transition-colors hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/80"
            aria-label="Export"
          >
            <Download size={16} />
            <span className="hidden text-[10px] font-black uppercase tracking-wider md:inline">
              Export
            </span>
          </button>
        </div>
      </header>
    );
  },
  (prev, next) =>
    prev.userPresets === next.userPresets &&
    prev.history.canUndo === next.history.canUndo &&
    prev.history.canRedo === next.history.canRedo &&
    prev.leftPanelOpen === next.leftPanelOpen &&
    prev.gridOverlay === next.gridOverlay &&
    prev.actions === next.actions &&
    prev.toggleLeftPanel === next.toggleLeftPanel &&
    prev.onEvolve === next.onEvolve &&
    prev.onExport === next.onExport &&
    prev.isRandomizing === next.isRandomizing,
);
