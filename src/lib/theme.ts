export type StudioTheme = "obsidian" | "bloom" | "azure";

export interface ThemeDefinition {
  id: StudioTheme;
  label: string;
  description: string;
  bg: string;
  accent: string;
  secondary: string;
}

export const DEFAULT_THEME: StudioTheme = "obsidian";

export const STUDIO_THEMES: ThemeDefinition[] = [
  {
    id: "obsidian",
    label: "Obsidian",
    description: "Deep obsidian canvas with Lime Cream & Indigo Bloom",
    bg: "#080710",
    accent: "#C2F774",
    secondary: "#5F3EB6",
  },
  {
    id: "bloom",
    label: "Bloom",
    description: "Indigo Bloom atmospheric dark with Hot Pink",
    bg: "#0D081D",
    accent: "#F369B7",
    secondary: "#5F3EB6",
  },
  {
    id: "azure",
    label: "Azure",
    description: "True Azure midnight dark with Lime Cream",
    bg: "#06041C",
    accent: "#C2F774",
    secondary: "#1800AE",
  },
];

export function isStudioTheme(value: string | null | undefined): value is StudioTheme {
  return value === "obsidian" || value === "bloom" || value === "azure";
}

export function getThemeDefinition(id: StudioTheme): ThemeDefinition {
  return STUDIO_THEMES.find((t) => t.id === id) || STUDIO_THEMES[0];
}

export function getNextTheme(current: StudioTheme): StudioTheme {
  const idx = STUDIO_THEMES.findIndex((t) => t.id === current);
  return STUDIO_THEMES[(idx + 1) % STUDIO_THEMES.length].id;
}

export function readCurrentTheme(): StudioTheme {
  if (typeof document === "undefined") return DEFAULT_THEME;
  const attr = document.documentElement.getAttribute("data-theme");
  return isStudioTheme(attr) ? attr : DEFAULT_THEME;
}

export function applyStudioTheme(next: StudioTheme): void {
  if (typeof document === "undefined") return;
  const def = getThemeDefinition(next);
  document.documentElement.setAttribute("data-theme", def.id);
  try {
    localStorage.setItem("theme", def.id);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", def.bg);
  }
  window.dispatchEvent(new CustomEvent("studio:theme-change", { detail: def.id }));
}
