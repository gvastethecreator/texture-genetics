import { act, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAppState } from "@/core/state/useAppState";
import { useTextureEditor } from "@/core/state/useTextureEditor";
import { TextureType } from "@/core/types/types";
import { WithEditorState } from "@/core/state/editorStore";
import { mockAppState } from "@/__tests__/helpers";

vi.mock("idb-keyval", () => ({
  get: vi.fn().mockResolvedValue(undefined),
  set: vi.fn().mockResolvedValue(undefined),
  del: vi.fn().mockResolvedValue(undefined),
}));

describe("useAppState", () => {
  it("commits an adopted variant as one history entry and keeps the camera", () => {
    const onStateChangeForHistory = vi.fn();
    const { result } = renderHook(() => useAppState({ onStateChangeForHistory }));
    const camera = result.current.store.get().camera;
    onStateChangeForHistory.mockClear();

    act(() => {
      result.current.actions.adoptVariant({
        ...mockAppState({ textureType: TextureType.MANDALA }),
        camera: { ...camera, fov: 90 },
      });
    });

    expect(onStateChangeForHistory).toHaveBeenCalledOnce();
    expect(onStateChangeForHistory.mock.calls[0][0]).toBe(result.current.store.get());
    expect(result.current.store.get().textureType).toBe(TextureType.MANDALA);
    expect(result.current.store.get().camera).toBe(camera);
  });

  it("updates subscribers without re-rendering the hook owner", () => {
    let ownerRenders = 0;
    const api: { updateParams?: (p: { scale: number }) => void } = {};

    function Owner() {
      ownerRenders += 1;
      const editor = useTextureEditor();
      api.updateParams = editor.actions.updateParams;
      return (
        <WithEditorState store={editor.store}>
          {(state) => <output aria-label="scale">{state.params.scale}</output>}
        </WithEditorState>
      );
    }

    render(<Owner />);
    const before = ownerRenders;
    act(() => api.updateParams?.({ scale: 3.25 }));

    expect(screen.getByLabelText("scale")).toHaveTextContent("3.25");
    expect(ownerRenders).toBe(before);
  });

  it("keeps the actions bag identity across param-only edits", () => {
    const { result } = renderHook(() => useAppState({ onStateChangeForHistory: vi.fn() }));
    const actions = result.current.actions;

    act(() => {
      result.current.actions.updateParams({ scale: 2.25 });
    });

    expect(result.current.actions).toBe(actions);
    expect(result.current.store.get().params.scale).toBe(2.25);
  });

  it("undoes and redoes pattern picks one step at a time", async () => {
    const { result } = renderHook(() => useTextureEditor());
    await act(async () => {
      await Promise.resolve();
    });

    act(() => result.current.actions.selectTexture(TextureType.CHECKER));
    act(() => result.current.actions.selectTexture(TextureType.MANDALA));
    act(() => result.current.history.undo());
    expect(result.current.store.get().textureType).toBe(TextureType.CHECKER);

    act(() => result.current.history.redo());
    expect(result.current.store.get().textureType).toBe(TextureType.MANDALA);
  });
});
