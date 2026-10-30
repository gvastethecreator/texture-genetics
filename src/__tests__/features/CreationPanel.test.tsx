import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CreationPanel, type CreationStageId } from "@/features/controls-panel/CreationPanel";
import { GeometryType } from "@/core/types/types";
import { mockAppState } from "@/__tests__/helpers";

const mockActions = () => ({
  updateState: vi.fn(),
  patchGroup: vi.fn(),
  updateParams: vi.fn(),
  updateParamAnimation: vi.fn(),
  selectTexture: vi.fn(),
  randomize: vi.fn(),
  randomizeParams: vi.fn(),
  randomizePalette: vi.fn(),
  randomizePatternSelection: vi.fn(),
  loadPreset: vi.fn(),
  deleteUserPreset: vi.fn(),
  resetState: vi.fn(),
  exportPresets: vi.fn(),
  importPresets: vi.fn(),
  addToast: vi.fn(),
});

const renderPanel = (activeStage: CreationStageId, actions = mockActions()) => {
  const onStageChange = vi.fn();
  render(
    <CreationPanel
      state={mockAppState({ geometry: GeometryType.CUBE })}
      userPresets={[]}
      actions={actions}
      history={{ commit: vi.fn() }}
      activeStage={activeStage}
      onStageChange={onStageChange}
      onEvolve={vi.fn()}
      exportActions={{
        onDownload: vi.fn(),
        onSpriteSheet: vi.fn(),
        onGifExport: vi.fn(),
        onHtmlExport: vi.fn(),
        onGlbExport: vi.fn(),
        onDownloadZip: vi.fn(),
      }}
    />,
  );
  return { actions, onStageChange };
};

describe("CreationPanel", () => {
  it("shows only the active stage and advances to the next one", () => {
    const { onStageChange } = renderPanel("start");
    expect(screen.getByText("Step 1 of 6")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Go to Start stage" })).toHaveAttribute(
      "aria-current",
      "step",
    );
    expect(screen.queryByRole("button", { name: "Sphere" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Next: Shape/ }));
    expect(onStageChange).toHaveBeenCalledWith("shape");
  });

  it("starts blank only after confirmation", () => {
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValueOnce(false);
    const { actions } = renderPanel("start");
    fireEvent.click(screen.getByRole("button", { name: "Blank" }));
    expect(actions.resetState).not.toHaveBeenCalled();

    confirmSpy.mockReturnValueOnce(true);
    fireEvent.click(screen.getByRole("button", { name: "Blank" }));
    expect(actions.resetState).toHaveBeenCalledOnce();
    expect(actions.addToast).toHaveBeenCalledWith("info", "Blank texture — Undo with Ctrl/⌘+Z");
    confirmSpy.mockRestore();
  });

  it("picks preview geometry in the shape stage", () => {
    const { actions } = renderPanel("shape");
    fireEvent.click(screen.getByRole("button", { name: "Sphere" }));
    expect(actions.updateState).toHaveBeenCalledWith({ geometry: GeometryType.SPHERE });
  });
});
