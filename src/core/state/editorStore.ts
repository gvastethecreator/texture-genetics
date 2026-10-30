import { useSyncExternalStore, type ReactNode } from "react";
import type { AppState } from "../types/types";

/**
 * The editor document lives outside React so the app shell never re-renders on a
 * slider tick; only components that read a slice subscribe to it.
 */
export interface EditorStore {
  get: () => AppState;
  set: (next: AppState | ((prev: AppState) => AppState)) => void;
  subscribe: (listener: () => void) => () => void;
}

export const createEditorStore = (initial: AppState): EditorStore => {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set: (next) => {
      const value = typeof next === "function" ? next(state) : next;
      if (value === state) return;
      state = value;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};

/** Subscribe to the whole document, or to a slice when a selector is given. */
export function useEditorState(store: EditorStore): AppState;
export function useEditorState<T>(store: EditorStore, selector: (state: AppState) => T): T;
export function useEditorState<T>(store: EditorStore, selector?: (state: AppState) => T) {
  const read = () => (selector ? selector(store.get()) : store.get());
  return useSyncExternalStore(store.subscribe, read, read);
}

/** Render-prop subscriber: only this subtree re-renders when the document changes. */
export const WithEditorState = ({
  store,
  children,
}: {
  store: EditorStore;
  children: (state: AppState) => ReactNode;
}) => children(useEditorState(store));
