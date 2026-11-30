import { useSyncExternalStore } from 'react';
import { SCENE } from '../theme.js';

/**
 * Colour theme: 'dark' (default) or 'light'. A tiny external store, like labStore, so both the interface (CSS
 * variables on <html data-theme>) and the 3D scene (useThemeMode) follow the same switch. The choice is remembered
 * in localStorage; storage can be blocked, so every access is guarded.
 */
const KEY = 'portfolio-theme';
const META = { dark: '#07111F', light: '#F2F6FB' };

function readStored() {
  try {
    const value = localStorage.getItem(KEY);
    if (value === 'dark' || value === 'light') return value;
  } catch (error) {
    /* storage unavailable: fall through to the default */
  }
  return null;
}

let mode = (typeof document !== 'undefined' && document.documentElement.dataset.theme) || readStored() || 'dark';
if (mode !== 'light') mode = 'dark';
const listeners = new Set();

function paint(next) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = next;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', META[next]);
}

export const getTheme = () => mode;

export function setTheme(next) {
  if (next !== 'light' && next !== 'dark') return;
  if (next === mode) return;
  mode = next;
  paint(next);
  try {
    localStorage.setItem(KEY, next);
  } catch (error) {
    /* not remembered, still applied */
  }
  listeners.forEach((listener) => listener());
}

export const toggleTheme = () => setTheme(mode === 'dark' ? 'light' : 'dark');

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** 'dark' | 'light'. Works inside the 3D canvas as well as in ordinary components. */
export const useThemeMode = () => useSyncExternalStore(subscribe, getTheme, () => 'dark');

/** The 3D scene colours for the current theme (see SCENE in theme.js). */
export const useScene = () => SCENE[useThemeMode()];

paint(mode);
