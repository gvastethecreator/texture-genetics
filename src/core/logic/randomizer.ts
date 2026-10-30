import * as THREE from "three";
import { AppState, TextureType, PaletteColor, ShaderParams } from "../types/types";
import { DEFAULTS } from "../constants";
import {
  PATTERN_CATEGORIES,
  PATTERN_MANIFEST,
  PATTERN_MANIFEST_BY_TYPE,
} from "../../data/patternManifest";

const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;
const randomBool = (chance = 0.5) => Math.random() < chance;
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

// --- COLOR THEORY LOGIC ---

type ColorStrategy = "analogous" | "complementary" | "triadic" | "monochromatic" | "random";

const strategies: ColorStrategy[] = [
  "analogous",
  "analogous",
  "complementary",
  "triadic",
  "monochromatic",
  "random",
];

export const generateHarmoniousPalette = (): PaletteColor[] => {
  // 1. Pick Base Color (HSL)
  const hue = Math.random();
  const sat = randomRange(0.5, 1.0); // Vibrant by default
  const light = randomRange(0.2, 0.8);

  // 2. Select Strategy
  const strategy = strategies[Math.floor(Math.random() * strategies.length)];
  const colors: string[] = [];

  const baseColor = new THREE.Color().setHSL(hue, sat, light);
  colors.push("#" + baseColor.getHexString());

  if (strategy === "monochromatic") {
    // Vary lightness/saturation, keep hue
    const count = randomInt(2, 4);
    for (let i = 0; i < count; i++) {
      const c = new THREE.Color().setHSL(hue, randomRange(0.2, 1.0), randomRange(0.1, 0.9));
      colors.push("#" + c.getHexString());
    }
  } else if (strategy === "analogous") {
    // Hue shift +/- 30 degrees (0.08 in 0-1 space)
    const count = randomInt(2, 4);
    for (let i = 0; i < count; i++) {
      const shift = (Math.random() - 0.5) * 0.16;
      const c = new THREE.Color().setHSL((hue + shift + 1.0) % 1.0, sat, randomRange(0.3, 0.7));
      colors.push("#" + c.getHexString());
    }
  } else if (strategy === "complementary") {
    // Base + Opposite
    const comp = new THREE.Color().setHSL((hue + 0.5) % 1.0, sat, randomRange(0.3, 0.7));
    colors.push("#" + comp.getHexString());
    // Maybe an accent?
    if (randomBool(0.5)) {
      const accent = new THREE.Color().setHSL(hue, 0.2, 0.95); // White-ish
      colors.push("#" + accent.getHexString());
    }
  } else if (strategy === "triadic") {
    // 120 degree separation
    const c2 = new THREE.Color().setHSL((hue + 0.33) % 1.0, sat, light);
    const c3 = new THREE.Color().setHSL((hue + 0.66) % 1.0, sat, light);
    colors.push("#" + c2.getHexString());
    colors.push("#" + c3.getHexString());
  } else {
    // Pure Random
    const count = randomInt(2, 5);
    for (let i = 0; i < count; i++) {
      const c = new THREE.Color().setHex(Math.random() * 0xffffff);
      colors.push("#" + c.getHexString());
    }
  }

  // Always include a dark/black background option for depth?
  if (randomBool(0.3)) colors.unshift("#000000");

  // Fill the 8 slots
  const palette: PaletteColor[] = [];
  for (let i = 0; i < 8; i++) {
    if (i < colors.length) {
      palette.push({ color: colors[i], enabled: true });
    } else {
      // Filler (Disabled)
      palette.push({ color: "#888888", enabled: false });
    }
  }
  return palette;
};

// Param Generation: Center-weighted distribution for elegance
const elegantParam = () => {
  const r = Math.random();
  // Simple easing to favor middle values (0.2 - 0.8)
  return r * r * (3 - 2 * r) * 0.8 + 0.1;
};

export const generateRandomParams = (): Partial<ShaderParams> => {
  return {
    scale: randomRange(1.0, 4.0),
    intensity: randomRange(0.8, 1.4),
    speed: randomRange(0.1, 0.5),
    factor: elegantParam(),
    distortion: randomBool(0.3) ? randomRange(0.1, 0.4) : 0,
    detail: randomRange(0.2, 0.7),
    seed: Math.floor(Math.random() * 100),
    p1: Math.random(),
    p2: Math.random(),
    p3: Math.random(),
    p4: Math.random(),
    p5: Math.random(),
    p6: Math.random(),
    p7: Math.random() * 0.6,
    p8: Math.random(),
    p9: Math.random(),
    p10: Math.random(),
    p11: Math.random(),
    p12: Math.random(),
    p13: Math.random(),
    p14: Math.random(),
    p15: Math.random(),
  };
};

export const catalogTextureTypes = (): TextureType[] => PATTERN_MANIFEST.map((entry) => entry.type);

export const generateSmartRandomState = (current: AppState): AppState => {
  const validTypes = catalogTextureTypes();
  const textureType = validTypes[Math.floor(Math.random() * validTypes.length)];
  const blendType = validTypes[Math.floor(Math.random() * validTypes.length)];

  const palette = generateHarmoniousPalette();
  const c1 = palette[0].color;
  const c2 = palette[1] ? palette[1].color : "#000000";

  const useBlend = randomBool(0.3);
  const useGlitch = randomBool(0.1);
  const usePixel = randomBool(0.1);
  const useSymmetry = randomBool(0.15);
  const useHolo = randomBool(0.1);

  return {
    ...current,
    textureType,
    params: {
      ...current.params,
      ...generateRandomParams(),
      color1: c1,
      color2: c2,
      palette: palette,
    },
    blending: {
      ...DEFAULTS.BLENDING,
      enabled: useBlend,
      type: blendType,
      mode: randomInt(1, 6),
      opacity: randomRange(0.3, 0.7),
      scale: randomRange(0.5, 3.0),
    },
    symmetry: {
      ...DEFAULTS.SYMMETRY,
      enabled: useSymmetry,
      segments: randomInt(3, 8),
      rotation: randomRange(0, 360),
    },
    postProcess: {
      ...DEFAULTS.POST_PROCESS,
      bloom: randomBool(0.4),
      bloomStrength: randomRange(0.5, 1.0),
      glitch: useGlitch,
      glitchStrength: randomRange(0.2, 0.8),
      pixelate: usePixel,
      pixelDensity: randomInt(32, 128),
    },
    environment: {
      ...current.environment,
      holographic: useHolo,
      holoStrength: randomRange(0.5, 1.2),
      envType: randomInt(0, 3),
    },
  };
};

// --- GENETICS: MUTATE THE CURRENT DOCUMENT ---

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

const jitter = (value: number, min: number, max: number, amount: number) =>
  clamp(value + (Math.random() * 2 - 1) * amount * (max - min), min, max);

const DYNAMIC_KEYS = [
  "p1",
  "p2",
  "p3",
  "p4",
  "p5",
  "p6",
  "p7",
  "p8",
  "p9",
  "p10",
  "p11",
  "p12",
  "p13",
  "p14",
  "p15",
] as const;

/** Gene groups a child can inherit changes in. Each child mutates several at once. */
export const MUTATION_GROUPS = ["pattern", "params", "palette", "warp", "material"] as const;
export type MutationGroup = (typeof MUTATION_GROUPS)[number];

/** Map the 0-1 UI strength to a drift that is always visible on screen. */
export const effectiveMutation = (strength: number) => 0.25 + 0.75 * clamp(strength, 0, 1);

const mutatePattern = (state: AppState, drift: number): AppState => {
  const family = PATTERN_CATEGORIES.find((category) => category.types.includes(state.textureType));
  const pool =
    family && family.types.length > 1 && Math.random() > drift * 0.6
      ? family.types
      : catalogTextureTypes();
  const others = pool.filter((type) => type !== state.textureType);
  return {
    ...state,
    textureType: others.length > 0 ? pick(others) : state.textureType,
    params: { ...state.params, ...generateRandomParams() },
  };
};

const mutateParams = (state: AppState, drift: number): AppState => {
  const ranges = PATTERN_MANIFEST_BY_TYPE[state.textureType]?.definition.ranges ?? {};
  const params = { ...state.params };
  params.scale = jitter(params.scale, 0.3, 6, drift * 0.5);
  params.intensity = jitter(params.intensity, 0.3, 2, drift * 0.4);
  params.factor = jitter(params.factor, 0, 1, drift);
  params.detail = jitter(params.detail, 0, 1, drift);
  for (const key of DYNAMIC_KEYS) {
    const range = ranges[key];
    params[key] = jitter(params[key], range?.min ?? 0, range?.max ?? 1, drift);
  }
  params.seed = Math.floor(Math.random() * 100);
  return { ...state, params };
};

const mutatePalette = (state: AppState, drift: number): AppState => {
  let palette = state.params.palette;
  if (randomBool(drift * 0.6)) {
    palette = generateHarmoniousPalette();
  } else {
    // Rotate hue far enough to read as a new colorway; shuffle order to move bands.
    const hueShift = (randomBool() ? 1 : -1) * randomRange(0.08, 0.5) * drift;
    const lightShift = randomRange(-0.15, 0.15) * drift;
    const enabled = palette
      .filter((entry) => entry.enabled)
      .map((entry) => ({
        ...entry,
        color: "#" + new THREE.Color(entry.color).offsetHSL(hueShift, 0, lightShift).getHexString(),
      }));
    if (randomBool(drift)) enabled.reverse();
    palette = [...enabled, ...palette.filter((entry) => !entry.enabled)];
  }
  const active = palette.filter((entry) => entry.enabled);
  return {
    ...state,
    params: {
      ...state.params,
      palette,
      color1: active[0]?.color ?? state.params.color1,
      color2: active[1]?.color ?? state.params.color2,
    },
  };
};

const mutateWarp = (state: AppState, drift: number): AppState => ({
  ...state,
  params: { ...state.params, distortion: jitter(state.params.distortion, 0, 1.2, drift) + 0.05 },
  transform: {
    ...state.transform,
    angle: (state.transform.angle + randomRange(-90, 90) * drift) % 360,
  },
  symmetry: randomBool(drift * 0.4)
    ? {
        ...state.symmetry,
        enabled: !state.symmetry.enabled,
        segments: randomInt(3, 10),
        rotation: randomRange(0, 360),
      }
    : state.symmetry,
});

const mutateMaterial = (state: AppState, drift: number): AppState => ({
  ...state,
  normalMap: { ...state.normalMap, strength: jitter(state.normalMap.strength, 0, 5, drift) },
  environment: {
    ...state.environment,
    roughness: jitter(state.environment.roughness, 0, 1, drift),
    metalness: jitter(state.environment.metalness, 0, 1, drift),
  },
});

const MUTATORS: Record<MutationGroup, (state: AppState, drift: number) => AppState> = {
  pattern: mutatePattern,
  params: mutateParams,
  palette: mutatePalette,
  warp: mutateWarp,
  material: mutateMaterial,
};

/** Groups that change the albedo enough to read in a thumbnail. */
const VISIBLE_GROUPS: readonly MutationGroup[] = ["pattern", "palette", "warp"];

/** Choose 2-4 gene groups (more at higher strength), always at least one visible one. */
export const pickMutationGroups = (strength: number): MutationGroup[] => {
  const count = 2 + Math.round(clamp(strength, 0, 1) * 2);
  const groups = new Set<MutationGroup>([pick(VISIBLE_GROUPS)]);
  while (groups.size < count) groups.add(pick(MUTATION_GROUPS));
  return [...groups];
};

/**
 * Return a sibling of `current` that differs in several gene groups.
 * `strength` (0-1) comes from the UI slider and maps to a visible drift.
 */
export const mutateState = (
  current: AppState,
  strength = 0.3,
  groups: readonly MutationGroup[] = pickMutationGroups(strength),
): AppState => {
  const drift = effectiveMutation(strength);
  return groups.reduce((state, group) => MUTATORS[group](state, drift), current);
};
