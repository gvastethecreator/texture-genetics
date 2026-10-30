import React, { memo } from "react";
import * as Icons from "lucide-react";
import { AppState } from "../../../core/types/types";
import { ControlSection, Label, Slider, Toggle } from "../../../shared/ui/Elements";

interface SceneFxPanelProps {
  state: AppState;
  updateStateGroup: <K extends keyof AppState>(key: K, values: Partial<AppState[K]>) => void;
  onCommit: () => void;
}

/** Camera lens effects render in the 3D viewport only; they never reach exported maps. */
export const SceneFxPanel: React.FC<SceneFxPanelProps> = memo(
  ({ state, updateStateGroup, onCommit }) => (
    <ControlSection title="Viewport Lens FX" icon={Icons.Aperture} color="#A78BFA">
      <p className="mb-3 text-[10px] leading-tight text-gray-500">
        Preview only. Use the texture effects above to bake looks into exports.
      </p>
      <div className="space-y-3">
        {/* BLOOM */}
        <div className="bg-black/20 p-2 rounded border border-white/5">
          <Toggle
            label="Bloom (Glow)"
            checked={state.environment.sceneBloom}
            onChange={(v) => updateStateGroup("environment", { sceneBloom: v })}
            onCommit={onCommit}
          />
          {state.environment.sceneBloom && (
            <div className="mt-2 space-y-2 animate-in fade-in">
              <div>
                <Label label="Intensity" />
                <Slider
                  min={0}
                  max={3}
                  value={state.environment.sceneBloomIntensity}
                  onChange={(v) => updateStateGroup("environment", { sceneBloomIntensity: v })}
                  onCommit={onCommit}
                />
              </div>
              <div>
                <Label label="Threshold" />
                <Slider
                  min={0}
                  max={1}
                  step={0.01}
                  value={state.environment.sceneBloomThreshold || 0.9}
                  onChange={(v) => updateStateGroup("environment", { sceneBloomThreshold: v })}
                  onCommit={onCommit}
                />
              </div>
              <div>
                <Label label="Radius" />
                <Slider
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={state.environment.sceneBloomRadius || 0.6}
                  onChange={(v) => updateStateGroup("environment", { sceneBloomRadius: v })}
                  onCommit={onCommit}
                />
              </div>
              <div>
                <Label label="Smoothing" />
                <Slider
                  min={0}
                  max={1}
                  step={0.01}
                  value={state.environment.sceneBloomSmoothing || 0.02}
                  onChange={(v) => updateStateGroup("environment", { sceneBloomSmoothing: v })}
                  onCommit={onCommit}
                />
              </div>
            </div>
          )}
        </div>

        {/* VIGNETTE */}
        <div className="bg-black/20 p-2 rounded border border-white/5">
          <Toggle
            label="Vignette"
            checked={state.environment.sceneVignette}
            onChange={(v) => updateStateGroup("environment", { sceneVignette: v })}
            onCommit={onCommit}
          />
          {state.environment.sceneVignette && (
            <div className="mt-2 space-y-2 animate-in fade-in">
              <div>
                <Label label="Offset" />
                <Slider
                  min={0}
                  max={1}
                  value={state.environment.sceneVignetteOffset || 0.5}
                  onChange={(v) => updateStateGroup("environment", { sceneVignetteOffset: v })}
                  onCommit={onCommit}
                />
              </div>
              <div>
                <Label label="Darkness" />
                <Slider
                  min={0}
                  max={1}
                  value={state.environment.sceneVignetteDarkness || 0.5}
                  onChange={(v) => updateStateGroup("environment", { sceneVignetteDarkness: v })}
                  onCommit={onCommit}
                />
              </div>
            </div>
          )}
        </div>

        {/* CHROMATIC */}
        <div className="bg-black/20 p-2 rounded border border-white/5">
          <Toggle
            label="Chromatic Aberration"
            checked={state.environment.sceneChromatic}
            onChange={(v) => updateStateGroup("environment", { sceneChromatic: v })}
            onCommit={onCommit}
          />
          {state.environment.sceneChromatic && (
            <div className="mt-2 space-y-2 animate-in fade-in">
              <div>
                <Label label="Offset" />
                <Slider
                  min={0}
                  max={0.02}
                  step={0.001}
                  value={state.environment.sceneChromaticOffset || 0.002}
                  onChange={(v) => updateStateGroup("environment", { sceneChromaticOffset: v })}
                  onCommit={onCommit}
                />
              </div>
              <Toggle
                label="Radial Modulation"
                checked={state.environment.sceneChromaticRadial ?? true}
                onChange={(v) => updateStateGroup("environment", { sceneChromaticRadial: v })}
                onCommit={onCommit}
              />
            </div>
          )}
        </div>

        {/* NOISE */}
        <div className="bg-black/20 p-2 rounded border border-white/5">
          <Toggle
            label="Film Grain"
            checked={state.environment.sceneNoise}
            onChange={(v) => updateStateGroup("environment", { sceneNoise: v })}
            onCommit={onCommit}
          />
          {state.environment.sceneNoise && (
            <div className="mt-2 animate-in fade-in">
              <Label label="Opacity" />
              <Slider
                min={0}
                max={1}
                value={state.environment.sceneNoiseOpacity || 0.2}
                onChange={(v) => updateStateGroup("environment", { sceneNoiseOpacity: v })}
                onCommit={onCommit}
              />
            </div>
          )}
        </div>

        {/* GLITCH */}
        <div className="bg-black/20 p-2 rounded border border-white/5">
          <Toggle
            label="Digital Glitch"
            checked={state.environment.sceneGlitch}
            onChange={(v) => updateStateGroup("environment", { sceneGlitch: v })}
            onCommit={onCommit}
          />
          {state.environment.sceneGlitch && (
            <div className="mt-2 space-y-2 animate-in fade-in">
              <div>
                <Label label="Strength" />
                <Slider
                  min={0}
                  max={1}
                  value={state.environment.sceneGlitchStrength || 0.5}
                  onChange={(v) => updateStateGroup("environment", { sceneGlitchStrength: v })}
                  onCommit={onCommit}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label label="Delay" />
                  <Slider
                    min={0.1}
                    max={5}
                    value={state.environment.sceneGlitchDelay || 1.5}
                    onChange={(v) => updateStateGroup("environment", { sceneGlitchDelay: v })}
                    onCommit={onCommit}
                  />
                </div>
                <div>
                  <Label label="Duration" />
                  <Slider
                    min={0.1}
                    max={2}
                    value={state.environment.sceneGlitchDuration || 0.6}
                    onChange={(v) => updateStateGroup("environment", { sceneGlitchDuration: v })}
                    onCommit={onCommit}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* TILT SHIFT */}
        <div className="bg-black/20 p-2 rounded border border-white/5">
          <Toggle
            label="Tilt Shift (Miniature)"
            checked={state.environment.sceneTiltShift}
            onChange={(v) => updateStateGroup("environment", { sceneTiltShift: v })}
            onCommit={onCommit}
          />
          {state.environment.sceneTiltShift && (
            <div className="mt-2 space-y-2 animate-in fade-in">
              <div>
                <Label label="Blur" />
                <Slider
                  min={0}
                  max={1}
                  value={state.environment.sceneTiltShiftBlur || 0.5}
                  onChange={(v) => updateStateGroup("environment", { sceneTiltShiftBlur: v })}
                  onCommit={onCommit}
                />
              </div>
              <div>
                <Label label="Focus Area" />
                <Slider
                  min={0.1}
                  max={0.9}
                  value={state.environment.sceneTiltShiftFocus || 0.5}
                  onChange={(v) => updateStateGroup("environment", { sceneTiltShiftFocus: v })}
                  onCommit={onCommit}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4. RETRO & STYLIZED (RESTORED) */}
      <div className="space-y-3 pt-3 border-t border-white/5">
        <div className="flex items-center gap-2 mb-1 text-cyan-400">
          <Icons.Gamepad2 size={14} />
          <span className="text-[10px] font-bold uppercase tracking-wider">Retro & Stylized</span>
        </div>

        <div className="bg-black/20 p-2 rounded border border-white/5 space-y-2">
          {/* Pixelate */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <Toggle
                label="Pixelate (8-bit)"
                checked={state.environment.scenePixelate}
                onChange={(v) => updateStateGroup("environment", { scenePixelate: v })}
                onCommit={onCommit}
              />
            </div>
          </div>

          {/* CRT / Scanlines */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <Toggle
                label="CRT Monitor"
                checked={state.environment.sceneScanlines}
                onChange={(v) => updateStateGroup("environment", { sceneScanlines: v })}
                onCommit={onCommit}
              />
            </div>
          </div>

          {/* ASCII */}
          <div className="flex justify-between items-center">
            <Toggle
              label="ASCII Matrix"
              checked={state.environment.sceneAscii}
              onChange={(v) => updateStateGroup("environment", { sceneAscii: v })}
              onCommit={onCommit}
            />
          </div>

          {/* Dither */}
          <div className="flex justify-between items-center">
            <Toggle
              label="1-Bit Dither"
              checked={state.environment.sceneDither}
              onChange={(v) => updateStateGroup("environment", { sceneDither: v })}
              onCommit={onCommit}
            />
          </div>

          {/* Outline */}
          <div className="flex justify-between items-center">
            <Toggle
              label="Edge Outline"
              checked={state.environment.sceneOutline}
              onChange={(v) => updateStateGroup("environment", { sceneOutline: v })}
              onCommit={onCommit}
            />
          </div>
        </div>
      </div>
    </ControlSection>
  ),
);
