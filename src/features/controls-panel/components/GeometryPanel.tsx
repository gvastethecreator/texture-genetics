import React, { memo, useRef } from "react";
import { AppState, GeometryType } from "../../../core/types/types";
import { ControlSection, Label, Slider, Select, Toggle } from "../../../shared/ui/Elements";
import { ingestUserFile } from "../../../shared/utils/ingest";
import {
  Box,
  Circle,
  Cylinder,
  Image,
  PenTool,
  Shapes,
  Smartphone,
  Square,
  Type,
  Upload,
} from "lucide-react";

interface GeometryPanelProps {
  state: AppState;
  updateStateGroup: <K extends keyof AppState>(key: K, values: Partial<AppState[K]>) => void;
  onChangeState: (s: Partial<AppState>) => void;
  onCommit: () => void;
  onToast: (type: "success" | "error" | "info", message: string) => void;
}

const GEOMETRY_OPTIONS = [
  { type: GeometryType.BACKGROUND, icon: Image, label: "Flat" },
  { type: GeometryType.PLANE, icon: Square, label: "Plane" },
  { type: GeometryType.CUBE, icon: Box, label: "Cube" },
  { type: GeometryType.SPHERE, icon: Circle, label: "Sphere" },
  { type: GeometryType.CYLINDER, icon: Cylinder, label: "Cylinder" },
  { type: GeometryType.CARD, icon: Smartphone, label: "Card" },
  { type: GeometryType.SVG, icon: PenTool, label: "SVG" },
  { type: GeometryType.TEXT, icon: Type, label: "Text" },
] as const;

export const GeometryPanel: React.FC<GeometryPanelProps> = memo(
  ({ state, updateStateGroup, onChangeState, onCommit, onToast }) => {
    const modelInputRef = useRef<HTMLInputElement>(null);

    const handleModelUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      const outcome = ingestUserFile(file, state);
      if (outcome.ok && outcome.patch && Object.keys(outcome.patch).length > 0) {
        onChangeState(outcome.patch);
        onCommit();
      }
      onToast(outcome.toast.type, outcome.toast.message);
    };

    return (
      <ControlSection title="Geometry" icon={Shapes} color="#F59E0B">
        <div role="group" aria-label="Preview geometry" className="mb-3 grid grid-cols-5 gap-1">
          {GEOMETRY_OPTIONS.map((item) => (
            <button
              key={item.type}
              type="button"
              aria-label={item.label}
              aria-pressed={state.geometry === item.type}
              title={item.label}
              onClick={() => {
                onChangeState({ geometry: item.type });
                onCommit();
              }}
              className={`flex flex-col items-center gap-1 rounded py-1.5 text-[9px] font-bold transition-colors ${state.geometry === item.type ? "bg-white text-black" : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"}`}
            >
              <item.icon size={14} />
              {item.label}
            </button>
          ))}
          <input
            type="file"
            ref={modelInputRef}
            onChange={handleModelUpload}
            accept=".obj,.gltf,.glb,.svg"
            className="hidden"
          />
          <button
            type="button"
            aria-label="Upload custom model"
            title="Upload OBJ, GLTF, GLB or SVG"
            onClick={() => modelInputRef.current?.click()}
            className={`flex flex-col items-center gap-1 rounded py-1.5 text-[9px] font-bold transition-colors ${state.geometry === GeometryType.CUSTOM ? "bg-white text-black" : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"}`}
          >
            <Upload size={14} />
            Model
          </button>
        </div>

        {state.geometry === GeometryType.SVG && (
          <div className="space-y-3">
            <Select
              label="Preset Shape"
              value={state.svg.preset}
              options={[
                { label: "Star", value: "star" },
                { label: "Heart", value: "heart" },
                { label: "Circle", value: "circle" },
              ]}
              onChange={(v) => {
                updateStateGroup("svg", { preset: v, url: null });
                onCommit();
              }}
            />

            <div className="space-y-1">
              <Label label="Custom SVG URL" />
              <input
                type="text"
                className="w-full bg-black/50 border border-white/10 rounded px-2 py-1 text-xs font-mono text-white focus:outline-none focus:border-accent-primary"
                placeholder="https://..."
                value={state.svg.url || ""}
                onChange={(e) => updateStateGroup("svg", { url: e.target.value })}
                onBlur={onCommit}
              />
            </div>

            <Slider
              label="Extrude Depth"
              value={state.svg.extrude}
              min={0.01}
              max={2.0}
              step={0.01}
              onChange={(v) => updateStateGroup("svg", { extrude: v })}
              onCommit={onCommit}
            />

            <Slider
              label="Scale"
              value={state.svg.scale}
              min={0.1}
              max={5.0}
              step={0.1}
              onChange={(v) => updateStateGroup("svg", { scale: v })}
              onCommit={onCommit}
            />
          </div>
        )}

        {state.geometry === GeometryType.TEXT && (
          <div className="space-y-3">
            <div className="space-y-1">
              <Label label="Text Content" />
              <input
                type="text"
                className="w-full bg-black/50 border border-white/10 rounded px-2 py-1 text-xs font-mono text-white focus:outline-none focus:border-accent-primary"
                value={state.text.text}
                onChange={(e) => updateStateGroup("text", { text: e.target.value })}
                onBlur={onCommit}
              />
            </div>

            <Select
              label="Font"
              value={state.text.font}
              options={[
                { label: "Helvetiker", value: "helvetiker" },
                { label: "Optimer", value: "optimer" },
                { label: "Gentilis", value: "gentilis" },
                { label: "Droid Sans", value: "droid/droid_sans" },
                { label: "Droid Serif", value: "droid/droid_serif" },
              ]}
              onChange={(v) => {
                updateStateGroup("text", { font: v });
                onCommit();
              }}
            />

            <Slider
              label="Size"
              value={state.text.size}
              min={0.1}
              max={5.0}
              step={0.1}
              onChange={(v) => updateStateGroup("text", { size: v })}
              onCommit={onCommit}
            />

            <Slider
              label="Extrude Depth"
              value={state.text.extrude}
              min={0.01}
              max={2.0}
              step={0.01}
              onChange={(v) => updateStateGroup("text", { extrude: v })}
              onCommit={onCommit}
            />

            <Toggle
              label="Bevel"
              checked={state.text.bevelEnabled}
              onChange={(v) => {
                updateStateGroup("text", { bevelEnabled: v });
                onCommit();
              }}
            />

            {state.text.bevelEnabled && (
              <>
                <Slider
                  label="Bevel Thickness"
                  value={state.text.bevelThickness}
                  min={0.01}
                  max={0.2}
                  step={0.01}
                  onChange={(v) => updateStateGroup("text", { bevelThickness: v })}
                  onCommit={onCommit}
                />
                <Slider
                  label="Bevel Size"
                  value={state.text.bevelSize}
                  min={0.01}
                  max={0.2}
                  step={0.01}
                  onChange={(v) => updateStateGroup("text", { bevelSize: v })}
                  onCommit={onCommit}
                />
              </>
            )}
          </div>
        )}
      </ControlSection>
    );
  },
);
