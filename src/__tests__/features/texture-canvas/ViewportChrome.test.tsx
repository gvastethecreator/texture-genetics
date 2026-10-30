import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ViewportChrome } from "@/features/texture-canvas/ViewportChrome";
import { GeometryType, ViewMode } from "@/core/types/types";
import { mockAppState } from "@/__tests__/helpers";

describe("ViewportChrome", () => {
  it("changes view mode from the toolbar", () => {
    const updateState = vi.fn();
    render(
      <ViewportChrome
        appState={mockAppState({ geometry: GeometryType.CUBE })}
        updateState={updateState}
        zoomLevel={100}
        controlsHandle={{ current: null }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Normal" }));
    expect(updateState).toHaveBeenCalledWith({ viewMode: ViewMode.NORMAL });
  });
});
