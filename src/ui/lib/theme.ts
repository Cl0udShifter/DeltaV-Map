import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'deltav_map_theme';
const THEME_COLORS: Record<Theme, string> = {
  light: '#f3f2f7',
  dark: '#14111c',
};
const DEFAULT_THEME: Theme = 'dark';

const listeners = new Set<() => void>();

function readStoredTheme(): Theme | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw);
    return parsed === 'light' || parsed === 'dark' ? parsed : null;
  } catch {
    return null;
  }
}

let currentTheme: Theme =
  typeof window !== 'undefined'
    ? (readStoredTheme() ?? DEFAULT_THEME)
    : DEFAULT_THEME;

function applyTheme(next: Theme): void {
  currentTheme = next;
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = next;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', THEME_COLORS[next]);
  }
  for (const listener of listeners) {
    listener();
  }
}

if (typeof document !== 'undefined') {
  applyTheme(currentTheme);
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (onStoreChange) => {
      listeners.add(onStoreChange);
      return () => listeners.delete(onStoreChange);
    },
    () => currentTheme,
    () => DEFAULT_THEME,
  );
}

export function toggleTheme(): void {
  const next: Theme = currentTheme === 'dark' ? 'light' : 'dark';
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage write errors in restricted browsing modes.
  }

  const root = document.documentElement;
  root.dataset.themeSwitching = '';
  const done = () => {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        delete root.dataset.themeSwitching;
      }),
    );
  };

  const reduceMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  const startViewTransition = (
    document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    }
  ).startViewTransition;

  if (!startViewTransition || reduceMotion) {
    applyTheme(next);
    done();
    return;
  }

  startViewTransition
    .call(document, () => applyTheme(next))
    .finished.finally(done);
}
