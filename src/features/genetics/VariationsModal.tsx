import React, { useCallback, useEffect, useRef, useState } from "react";
import * as Icons from "lucide-react";
import { AppState } from "../../core/types/types";
import { mutateState } from "../../core/logic/randomizer";
import {
  DUPLICATE_DISTANCE,
  isFlat,
  signatureDistance,
  type ImageSignature,
} from "../../core/logic/imageSignature";
import { renderPreview } from "./renderPreview";
import { useModalFocus } from "../../shared/hooks/useModalFocus";

const VARIATION_COUNT = 8;
const THUMB_SIZE = 192;
const MAX_ATTEMPTS = 5;
const DEFAULT_STRENGTH = 0.4;

interface Variation {
  state: AppState;
  url: string | null;
}

interface VariationsModalProps {
  base: AppState;
  onAdopt: (variant: AppState) => void;
  onClose: () => void;
}

/** Genetics: mutate the current texture into siblings, preview them, adopt or breed one. */
export const VariationsModal: React.FC<VariationsModalProps> = ({ base, onAdopt, onClose }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const runRef = useRef(0);
  const urlsRef = useRef<string[]>([]);
  const [parent, setParent] = useState(base);
  const [strength, setStrength] = useState(DEFAULT_STRENGTH);
  const [variations, setVariations] = useState<Variation[]>([]);
  const [generation, setGeneration] = useState(1);
  useModalFocus({ isOpen: true, containerRef: contentRef, onClose });

  const releaseUrls = () => {
    urlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    urlsRef.current = [];
  };

  const breed = useCallback(async (from: AppState, mutationStrength: number) => {
    const run = ++runRef.current;
    releaseUrls();
    setVariations(Array.from({ length: VARIATION_COUNT }, () => ({ state: from, url: null })));

    // One shared offscreen renderer: render in sequence, newest run wins.
    const seen: ImageSignature[] = [];
    try {
      seen.push((await renderPreview(from, THUMB_SIZE)).signature);
    } catch (error) {
      console.error("[Genetics] Parent render failed", error);
    }

    for (let index = 0; index < VARIATION_COUNT; index += 1) {
      let best: { state: AppState; blob: Blob; signature: ImageSignature; score: number } | null =
        null;
      for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
        const candidate = mutateState(from, mutationStrength);
        try {
          const preview = await renderPreview(candidate, THUMB_SIZE);
          if (run !== runRef.current) return;
          if (isFlat(preview.signature)) continue;
          // Score = distance to the closest texture already on screen (parent included).
          const score = Math.min(
            Infinity,
            ...seen.map((other) => signatureDistance(preview.signature, other)),
          );
          if (!best || score > best.score) best = { state: candidate, ...preview, score };
          if (score >= DUPLICATE_DISTANCE) break;
        } catch (error) {
          console.error("[Genetics] Thumbnail render failed", error);
        }
      }
      if (run !== runRef.current) return;
      if (!best) continue;
      seen.push(best.signature);
      const url = URL.createObjectURL(best.blob);
      urlsRef.current.push(url);
      const chosen = best.state;
      setVariations((current) =>
        current.map((entry, i) => (i === index ? { state: chosen, url } : entry)),
      );
    }
  }, []);

  useEffect(() => {
    void breed(base, DEFAULT_STRENGTH);
    return () => {
      runRef.current += 1;
      releaseUrls();
    };
  }, [base, breed]);

  const breedFrom = (variant: AppState) => {
    setParent(variant);
    setGeneration((value) => value + 1);
    void breed(variant, strength);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close variations"
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-sm motion-reduce:backdrop-blur-none"
      />
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="variations-title"
        tabIndex={-1}
        className="relative z-10 flex max-h-[calc(100dvh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-border bg-[#0D0D0D] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-border bg-[#151515] p-4">
          <div className="flex items-center gap-3">
            <Icons.Dna size={18} className="text-white" />
            <div>
              <h2
                id="variations-title"
                className="text-sm font-black uppercase tracking-widest text-gray-100"
              >
                Evolve variations
              </h2>
              <p className="text-[10px] text-gray-500">
                Generation {generation} · pick one to adopt, or breed from it
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-[10px] font-bold uppercase text-gray-400">
              Mutation
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={strength}
                onChange={(event) => setStrength(Number(event.target.value))}
                aria-label="Mutation strength"
                className="w-24 accent-white"
              />
              <span className="w-8 font-mono">{Math.round(strength * 100)}%</span>
            </label>
            <button
              type="button"
              onClick={() => void breed(parent, strength)}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-200 hover:bg-white/10"
            >
              <Icons.RefreshCw size={12} /> Reroll
            </button>
            <button
              type="button"
              aria-label="Close variations"
              onClick={onClose}
              className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-white"
            >
              <Icons.X size={16} />
            </button>
          </div>
        </div>

        <ul
          aria-label="Variations"
          className="grid grid-cols-2 gap-3 overflow-y-auto p-4 sm:grid-cols-4"
        >
          {variations.map((variation, index) => (
            <li key={`${generation}-${index}`} className="group relative">
              <button
                type="button"
                onClick={() => onAdopt(variation.state)}
                aria-label={`Adopt variation ${index + 1}`}
                className="block aspect-square w-full overflow-hidden rounded-lg border border-white/10 bg-[#151515] hover:border-white/60"
              >
                {variation.url ? (
                  <img src={variation.url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center">
                    <Icons.Loader2 size={18} className="animate-spin text-gray-600" />
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => breedFrom(variation.state)}
                aria-label={`Breed from variation ${index + 1}`}
                className="absolute right-1.5 bottom-1.5 flex items-center gap-1 rounded bg-black/75 px-2 py-1 text-[9px] font-bold uppercase text-gray-200 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-white"
              >
                <Icons.GitBranch size={10} /> Breed
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
