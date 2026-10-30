import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Header } from "../../features/ui/Header";
import { mockAppState, mockHistory, mockHeaderActions } from "../helpers";

describe("Header", () => {
  it("renders the app logo/title", () => {
    render(
      <Header
        state={mockAppState()}
        userPresets={[]}
        actions={mockHeaderActions()}
        history={mockHistory()}
        toggleLeftPanel={vi.fn()}
        leftPanelOpen={false}
        onEvolve={vi.fn()}
        onExport={vi.fn()}
      />,
    );
    expect(screen.getByText("Texture Genetics")).toBeInTheDocument();
  });

  it("calls toggleLeftPanel when sidebar toggle clicked", () => {
    const toggleLeft = vi.fn();
    render(
      <Header
        state={mockAppState()}
        userPresets={[]}
        actions={mockHeaderActions()}
        history={mockHistory()}
        toggleLeftPanel={toggleLeft}
        leftPanelOpen={false}
        onEvolve={vi.fn()}
        onExport={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Open texture tools" }));
    expect(toggleLeft).toHaveBeenCalledOnce();
  });

  it("calls randomize when randomize button is clicked", () => {
    const actions = mockHeaderActions();
    render(
      <Header
        state={mockAppState()}
        userPresets={[]}
        actions={actions}
        history={mockHistory()}
        toggleLeftPanel={vi.fn()}
        leftPanelOpen={false}
        onEvolve={vi.fn()}
        onExport={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Randomize texture" }));
    expect(actions.randomize).toHaveBeenCalledOnce();
  });

  it("opens export and evolve from the top bar", () => {
    const onEvolve = vi.fn();
    const onExport = vi.fn();
    render(
      <Header
        state={mockAppState()}
        userPresets={[]}
        actions={mockHeaderActions()}
        history={mockHistory()}
        toggleLeftPanel={vi.fn()}
        leftPanelOpen
        onEvolve={onEvolve}
        onExport={onExport}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Export" }));
    fireEvent.click(screen.getByRole("button", { name: "Evolve variations" }));
    expect(onExport).toHaveBeenCalledOnce();
    expect(onEvolve).toHaveBeenCalledOnce();
  });

  it("saves a named preset from the prompt", async () => {
    const promptSpy = vi.spyOn(window, "prompt").mockReturnValue("My Look");
    const actions = mockHeaderActions();
    render(
      <Header
        state={mockAppState()}
        userPresets={[]}
        actions={actions}
        history={mockHistory()}
        toggleLeftPanel={vi.fn()}
        leftPanelOpen={false}
        onEvolve={vi.fn()}
        onExport={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save preset" }));
    expect(actions.saveUserPreset).toHaveBeenCalledWith("My Look");
    promptSpy.mockRestore();
  });

  it("toasts when the preset name is blank", () => {
    const promptSpy = vi.spyOn(window, "prompt").mockReturnValue("   ");
    const actions = mockHeaderActions();
    render(
      <Header
        state={mockAppState()}
        userPresets={[]}
        actions={actions}
        history={mockHistory()}
        toggleLeftPanel={vi.fn()}
        leftPanelOpen={false}
        onEvolve={vi.fn()}
        onExport={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save preset" }));
    expect(actions.saveUserPreset).not.toHaveBeenCalled();
    expect(actions.addToast).toHaveBeenCalledWith("error", "Preset name cannot be blank");
    promptSpy.mockRestore();
  });

  it("announces a unique name when the requested name already exists", () => {
    const promptSpy = vi.spyOn(window, "prompt").mockReturnValue("Look");
    const actions = mockHeaderActions();
    render(
      <Header
        state={mockAppState()}
        userPresets={[{ id: "1", name: "Look", date: 1, state: {} }]}
        actions={actions}
        history={mockHistory()}
        toggleLeftPanel={vi.fn()}
        leftPanelOpen={false}
        onEvolve={vi.fn()}
        onExport={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Save preset" }));
    expect(actions.saveUserPreset).toHaveBeenCalledWith("Look 2");
    expect(actions.addToast).toHaveBeenCalledWith("info", "Saved as Look 2");
    promptSpy.mockRestore();
  });
});
