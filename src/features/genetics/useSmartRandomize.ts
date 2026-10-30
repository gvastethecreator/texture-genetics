import { useCallback, useRef, useState } from "react";
import type { AppState } from "../../core/types/types";
import type { EditorStore } from "../../core/state/editorStore";
import { generateSmartRandomState } from "../../core/logic/randomizer";
import { isFlat } from "../../core/logic/imageSignature";

const MAX_ATTEMPTS = 6;
const PROBE_SIZE = 64;

/**
 * Randomize, but render a small probe first and reroll results that come out as a
 * solid fill. Skips the probe while an export holds the shared offscreen renderer.
 */
export const useSmartRandomize = (
  store: EditorStore,
  adopt: (state: AppState) => void,
  isGenerating: boolean,
) => {
  const busyRef = useRef(false);
  const [isRandomizing, setIsRandomizing] = useState(false);
  const randomize = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setIsRandomizing(true);
    let candidate = generateSmartRandomState(store.get());
    try {
      if (!isGenerating) {
        const { renderPreview } = await import("./renderPreview");
        for (let attempt = 1; attempt < MAX_ATTEMPTS; attempt += 1) {
          const { signature } = await renderPreview(candidate, PROBE_SIZE);
          if (!isFlat(signature)) break;
          candidate = generateSmartRandomState(store.get());
        }
      }
    } catch (error) {
      // The probe is a quality filter; a failed render must not block randomize.
      console.error("[Randomize] Probe failed", error);
    }
    adopt(candidate);
    busyRef.current = false;
    setIsRandomizing(false);
  }, [store, adopt, isGenerating]);
  return { randomize, isRandomizing };
};
