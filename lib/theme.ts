"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "./themeScript";

/** Light, dark, or whatever the phone is set to. Kept on the device. */

export type ThemeChoice = "system" | "light" | "dark";

/** Matches --canvas in globals.css; the browser and status bar take it from here. */
const CHROME_COLOR = { light: "#f4f3fa", dark: "#0b0a14" } as const;

/** Exposed by the Android shell (MainActivity) to match its system bars to the page. */
type NativeShell = { setDarkTheme: (dark: boolean) => void };

const listeners = new Set<() => void>();

function readThemeChoice(): ThemeChoice {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

export function applyTheme(choice: ThemeChoice = readThemeChoice()): void {
  const dark =
    choice === "dark" ||
    (choice === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const theme = dark ? "dark" : "light";

  document.documentElement.dataset.theme = theme;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", CHROME_COLOR[theme]));
  (window as { MeraBillShell?: NativeShell }).MeraBillShell?.setDarkTheme(dark);
}

export function saveThemeChoice(choice: ThemeChoice): void {
  try {
    if (choice === "system") window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // Without storage the choice still applies until the app is closed.
  }
  applyTheme(choice);
  listeners.forEach((listener) => listener());
}

/** Flips whatever is showing now, which may have come from the phone's own setting. */
export function toggleTheme(): void {
  saveThemeChoice(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
}

export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    readThemeChoice,
    () => "system",
  );
}
