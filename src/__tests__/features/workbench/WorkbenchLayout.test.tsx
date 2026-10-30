import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorkbenchLayout } from "@/features/workbench/WorkbenchLayout";
import { createEditorStore } from "@/core/state/editorStore";
import { mockAppState, mockHeaderActions, mockHistory } from "@/__tests__/helpers";

const renderLayout = (overrides: Partial<React.ComponentProps<typeof WorkbenchLayout>> = {}) =>
  render(
    <WorkbenchLayout
      store={createEditorStore(mockAppState())}
      userPresets={[]}
      actions={mockHeaderActions() as never}
      history={mockHistory()}
      isCompactWorkbench={false}
      showPanel
      panelRef={{ current: null }}
      onClosePanel={vi.fn()}
      togglePanel={vi.fn()}
      activeStage="start"
      onStageChange={vi.fn()}
      onEvolve={vi.fn()}
      onExport={vi.fn()}
      canvas={<div>canvas</div>}
      isGenerating={false}
      progress={0}
      renderer={null}
      exportActions={{
        onDownload: vi.fn(),
        onSpriteSheet: vi.fn(),
        onGifExport: vi.fn(),
        onHtmlExport: vi.fn(),
        onGlbExport: vi.fn(),
        onDownloadZip: vi.fn(),
      }}
      {...overrides}
    />,
  );

describe("WorkbenchLayout", () => {
  it("closes the compact creation panel from the overlay", () => {
    const onClosePanel = vi.fn();
    renderLayout({ isCompactWorkbench: true, onClosePanel });
    fireEvent.click(screen.getByRole("button", { name: "Close inspector" }));
    expect(onClosePanel).toHaveBeenCalledOnce();
  });

  it("names the active export task", () => {
    renderLayout({ isGenerating: true, progress: 40, activeTaskName: "GIF" });
    expect(screen.getByRole("status")).toHaveAttribute("aria-label", "Exporting GIF, 40% complete");
  });
});
