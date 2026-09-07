import type { AppState } from "../types/types";

export const SESSION_UI_KEYS = [
  "isSettingsOpen",
  "isCodeOpen",
  "isShortcutsOpen",
  "isFullscreen",
] as const;

export type SessionUiKey = (typeof SESSION_UI_KEYS)[number];

export type SessionUiState = Pick<AppState, SessionUiKey>;

export const sessionUiFrom = (state: Pick<AppState, SessionUiKey>): SessionUiState => ({
  isSettingsOpen: state.isSettingsOpen,
  isCodeOpen: state.isCodeOpen,
  isShortcutsOpen: state.isShortcutsOpen,
  isFullscreen: state.isFullscreen,
});

export const stripSessionUi = <T extends Partial<AppState>>(state: T): Omit<T, SessionUiKey> => {
  const next = { ...state };
  for (const key of SESSION_UI_KEYS) delete next[key];
  return next;
};
