import { AppState, ViewMode } from "../../core/types/types";
import {
  computeSignature,
  SIGNATURE_GRID,
  type ImageSignature,
} from "../../core/logic/imageSignature";
import { generateStillImage } from "../export/strategies/imageStrategy";

export interface RenderedPreview {
  blob: Blob;
  signature: ImageSignature;
}

/** Render the albedo offscreen at `size` px and fingerprint it. */
export const renderPreview = async (state: AppState, size: number): Promise<RenderedPreview> => {
  const blob = await generateStillImage(
    {
      ...state,
      resolution: size,
      settings: { ...state.settings, exportFormat: "png" },
    },
    () => {},
    ViewMode.ALBEDO,
  );
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = SIGNATURE_GRID;
  canvas.height = SIGNATURE_GRID;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("2D canvas unavailable");
  context.drawImage(bitmap, 0, 0, SIGNATURE_GRID, SIGNATURE_GRID);
  bitmap.close();
  const pixels = context.getImageData(0, 0, SIGNATURE_GRID, SIGNATURE_GRID).data;
  return { blob, signature: computeSignature(pixels) };
};
