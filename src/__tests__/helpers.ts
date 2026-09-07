import { vi } from "vitest";
import { AppState } from "../core/types/types";
import { createDefaultAppState } from "../core/state/defaultState";

export const mockAppState = (overrides?: Partial<AppState>): AppState => ({
  ...createDefaultAppState(),
  ...overrides,
});

export const mockHistory = () => ({
  canUndo: false,
  canRedo: false,
  undo: vi.fn(),
  redo: vi.fn(),
  commit: vi.fn(),
});

export const mockHeaderActions = () => ({
  updateState: vi.fn(),
  randomize: vi.fn(),
  loadPreset: vi.fn(),
  selectTexture: vi.fn(),
  saveUserPreset: vi.fn(async () => "preset-1"),
  deleteUserPreset: vi.fn(),
  resetState: vi.fn(),
  addToast: vi.fn(),
});
