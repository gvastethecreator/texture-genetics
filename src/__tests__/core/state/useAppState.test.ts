import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAppState } from "@/core/state/useAppState";
import { useTextureEditor } from "@/core/state/useTextureEditor";
import { TextureType } from "@/core/types/types";

vi.mock("idb-keyval", () => ({
  get: vi.fn().mockResolvedValue(undefined),
  set: vi.fn().mockResolvedValue(undefined),
  del: vi.fn().mockResolvedValue(undefined),
}));

describe("useAppState", () => {
  it("commits the randomized document as one history entry", () => {
    const onStateChangeForHistory = vi.fn();
    const { result } = renderHook(() => useAppState({ onStateChangeForHistory }));

    act(() => {
      result.current.actions.updateState({ animate: false });
    });
    onStateChangeForHistory.mockClear();

    act(() => {
      result.current.actions.randomize();
    });

    expect(onStateChangeForHistory).toHaveBeenCalledOnce();
    expect(onStateChangeForHistory.mock.calls[0][0]).toBe(result.current.state);
    expect(result.current.state.animate).toBe(false);
  });

  it("keeps the actions bag identity across param-only edits", () => {
    const { result } = renderHook(() => useAppState({ onStateChangeForHistory: vi.fn() }));
    const actions = result.current.actions;

    act(() => {
      result.current.actions.updateParams({ scale: 2.25 });
    });

    expect(result.current.actions).toBe(actions);
    expect(result.current.state.params.scale).toBe(2.25);
  });

  it("undoes and redoes pattern picks one step at a time", async () => {
    const { result } = renderHook(() => useTextureEditor());
    await act(async () => {
      await Promise.resolve();
    });

    act(() => result.current.actions.selectTexture(TextureType.CHECKER));
    act(() => result.current.actions.selectTexture(TextureType.MANDALA));
    act(() => result.current.history.undo());
    expect(result.current.state.textureType).toBe(TextureType.CHECKER);

    act(() => result.current.history.redo());
    expect(result.current.state.textureType).toBe(TextureType.MANDALA);
  });
});
