import React, { memo, useState } from "react";
import * as Icons from "lucide-react";
import { AppState, ViewMode } from "../../../core/types/types";
import { ControlSection, Label, Slider, ActionButton } from "../../../shared/ui/Elements";
import { copyToClipboard } from "../../../shared/utils/clipboard";

interface ExportPanelProps {
  state: AppState;
  updateStateGroup: <K extends keyof AppState>(key: K, values: Partial<AppState[K]>) => void;
  onSpriteSheet: () => void;
  onGifExport: () => void;
  onVideoRecord?: () => void;
  onHtmlExport: () => void;
  onGlbExport: () => void;
  isGenerating?: boolean;
  onCommit: () => void;
  onDownload: (overrideViewMode?: ViewMode) => void;
  onChangeState: (s: Partial<AppState>) => void;
  exportPresets?: () => void;
  onDownloadZip?: () => void;
  getDocument?: () => AppState;
}

const RESOLUTIONS = [512, 1024, 2048, 4096] as const;
const FORMATS = ["png", "jpeg", "webp"] as const;

const MAPS = [
  { mode: ViewMode.ALBEDO, label: "Albedo", icon: Icons.Image },
  { mode: ViewMode.NORMAL, label: "Normal", icon: Icons.Activity },
  { mode: ViewMode.HEIGHT, label: "Height", icon: Icons.AlignVerticalJustifyCenter },
  { mode: ViewMode.UV, label: "UV", icon: Icons.Grid },
  { mode: ViewMode.RENDER, label: "Render", icon: Icons.Sparkles },
] as const;

const chipClass = (active: boolean) =>
  `flex-1 rounded py-1.5 text-[10px] font-bold uppercase transition-colors ${active ? "bg-white text-black" : "border border-white/10 bg-surface text-gray-400 hover:bg-white/5"}`;

export const ExportPanel: React.FC<ExportPanelProps> = memo(
  ({
    state,
    updateStateGroup,
    onSpriteSheet,
    onGifExport,
    onVideoRecord,
    onHtmlExport,
    onGlbExport,
    isGenerating,
    onCommit,
    onDownload,
    onChangeState,
    exportPresets,
    onDownloadZip,
    getDocument,
  }) => {
    const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
    const [showAdvanced, setShowAdvanced] = useState(false);

    const handleCopyHtml = async () => {
      const { generateLegacyStandaloneHtml } = await import("../../export/legacy/standaloneHtml");
      const html = generateLegacyStandaloneHtml(getDocument ? getDocument() : state);
      setCopyStatus((await copyToClipboard(html)) ? "copied" : "failed");
      setTimeout(() => setCopyStatus("idle"), 2500);
    };

    const busyIcon = (Icon: Icons.LucideIcon) =>
      isGenerating ? <Icons.Loader2 className="animate-spin" size={14} /> : <Icon size={14} />;

    return (
      <>
        <ControlSection title="Texture Maps" icon={Icons.Download} color="#E0E0E0">
          <div className="space-y-3" aria-busy={Boolean(isGenerating)}>
            <div>
              <Label label="Resolution" />
              <div role="group" aria-label="Texture resolution" className="flex gap-1">
                {RESOLUTIONS.map((res) => (
                  <button
                    key={res}
                    type="button"
                    aria-pressed={state.resolution === res}
                    onClick={() => onChangeState({ resolution: res })}
                    className={chipClass(state.resolution === res)}
                  >
                    {res}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label label="Format" />
              <div role="group" aria-label="Export format" className="flex gap-1">
                {FORMATS.map((format) => (
                  <button
                    key={format}
                    type="button"
                    aria-pressed={state.settings.exportFormat === format}
                    onClick={() =>
                      onChangeState({ settings: { ...state.settings, exportFormat: format } })
                    }
                    className={chipClass(state.settings.exportFormat === format)}
                  >
                    {format}
                  </button>
                ))}
              </div>
            </div>

            {onDownloadZip && (
              <ActionButton onClick={onDownloadZip} disabled={isGenerating} primary>
                {busyIcon(Icons.Package)}
                {isGenerating ? "Packing ZIP..." : "Download all maps (ZIP)"}
              </ActionButton>
            )}
            <div className="grid grid-cols-5 gap-1">
              {MAPS.map((map) => (
                <button
                  key={map.label}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onDownload(map.mode)}
                  aria-label={`Download ${map.label} map`}
                  title={`Download ${map.label}`}
                  className="flex flex-col items-center gap-1 rounded border border-white/10 bg-surface py-2 text-[9px] font-bold uppercase text-gray-300 hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <map.icon size={14} />
                  {map.label}
                </button>
              ))}
            </div>
          </div>
        </ControlSection>

        <ControlSection title="Animation" icon={Icons.Film} color="#8B5CF6">
          <div className="mb-3 grid grid-cols-2 gap-3">
            <div>
              <Label label="Cols" />
              <Slider
                min={1}
                max={16}
                step={1}
                value={state.spriteSheet.columns}
                onChange={(v) => updateStateGroup("spriteSheet", { columns: v })}
                onCommit={onCommit}
              />
            </div>
            <div>
              <Label label="Rows" />
              <Slider
                min={1}
                max={16}
                step={1}
                value={state.spriteSheet.rows}
                onChange={(v) => updateStateGroup("spriteSheet", { rows: v })}
                onCommit={onCommit}
              />
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <Label label="Total Frames" />
              <Slider
                min={1}
                max={64}
                step={1}
                value={state.spriteSheet.totalFrames}
                onChange={(v) => updateStateGroup("spriteSheet", { totalFrames: v })}
                onCommit={onCommit}
              />
            </div>
            <div>
              <Label label="Loop Duration (s)" />
              <Slider
                min={0.1}
                max={5}
                value={state.spriteSheet.duration}
                onChange={(v) => updateStateGroup("spriteSheet", { duration: v })}
                onCommit={onCommit}
              />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <ActionButton onClick={onSpriteSheet} disabled={isGenerating}>
              {busyIcon(Icons.Grid)} Sheet
            </ActionButton>
            <ActionButton onClick={onGifExport} disabled={isGenerating}>
              {busyIcon(Icons.Clapperboard)} GIF
            </ActionButton>
            <ActionButton
              onClick={() => onVideoRecord?.()}
              disabled={isGenerating || !onVideoRecord}
            >
              {busyIcon(Icons.Video)} WebM
            </ActionButton>
          </div>
        </ControlSection>

        <div className="rounded-lg border border-dashed border-white/10">
          <button
            type="button"
            aria-expanded={showAdvanced}
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex w-full items-center justify-between px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-gray-200"
          >
            <span className="flex items-center gap-2">
              <Icons.SlidersHorizontal size={12} /> Advanced · 3D, web and project
            </span>
            <Icons.ChevronDown size={14} className={showAdvanced ? "rotate-180" : ""} />
          </button>
          {showAdvanced && (
            <div className="grid grid-cols-2 gap-2 p-2 pt-0">
              <ActionButton onClick={onGlbExport} disabled={isGenerating}>
                {busyIcon(Icons.Box)} GLB model
              </ActionButton>
              <ActionButton onClick={onHtmlExport} disabled={isGenerating}>
                {busyIcon(Icons.Code)} HTML file
              </ActionButton>
              <ActionButton onClick={handleCopyHtml}>
                {copyStatus === "copied" ? <Icons.Check size={14} /> : <Icons.Copy size={14} />}
                {copyStatus === "copied"
                  ? "Copied!"
                  : copyStatus === "failed"
                    ? "Copy failed"
                    : "Copy HTML"}
              </ActionButton>
              <ActionButton onClick={() => onChangeState({ isCodeOpen: true })}>
                <Icons.FileCode2 size={14} /> View code
              </ActionButton>
              <ActionButton onClick={exportPresets ?? (() => {})} disabled={!exportPresets}>
                <Icons.Save size={14} /> Project file
              </ActionButton>
              <ActionButton onClick={() => onChangeState({ isFullscreen: true })}>
                <Icons.Maximize size={14} /> Fullscreen
              </ActionButton>
            </div>
          )}
        </div>
      </>
    );
  },
  (prev, next) =>
    prev.isGenerating === next.isGenerating &&
    prev.state.spriteSheet === next.state.spriteSheet &&
    prev.state.settings === next.state.settings &&
    prev.state.resolution === next.state.resolution &&
    prev.onSpriteSheet === next.onSpriteSheet &&
    prev.onGifExport === next.onGifExport &&
    prev.onVideoRecord === next.onVideoRecord &&
    prev.onHtmlExport === next.onHtmlExport &&
    prev.onGlbExport === next.onGlbExport &&
    prev.onDownload === next.onDownload &&
    prev.onDownloadZip === next.onDownloadZip &&
    prev.exportPresets === next.exportPresets,
);
