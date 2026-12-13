import { useEffect, useState } from "react";
import { Palette } from "lucide-react";
import {
  DEFAULT_THEME,
  applyStudioTheme,
  getNextTheme,
  getThemeDefinition,
  readCurrentTheme,
  type StudioTheme,
} from "@lib/theme";

interface Props {
  compact?: boolean;
}

export default function ThemeToggle({ compact = false }: Props) {
  const [theme, setTheme] = useState<StudioTheme>(DEFAULT_THEME);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTheme(readCurrentTheme());
    setMounted(true);

    const onThemeSync = () => setTheme(readCurrentTheme());
    window.addEventListener("studio:theme-change", onThemeSync);
    document.addEventListener("astro:after-swap", onThemeSync);
    return () => {
      window.removeEventListener("studio:theme-change", onThemeSync);
      document.removeEventListener("astro:after-swap", onThemeSync);
    };
  }, []);

  const cycleTheme = () => {
    const next = getNextTheme(theme);
    applyStudioTheme(next);
    setTheme(next);
  };

  const activeDef = getThemeDefinition(mounted ? theme : DEFAULT_THEME);
  const nextDef = getThemeDefinition(getNextTheme(activeDef.id));

  return (
    <button
      type="button"
      onClick={cycleTheme}
      aria-label={`Switch theme to ${nextDef.label} (current: ${activeDef.label})`}
      title={`Theme: ${activeDef.label} — Click or press T to switch to ${nextDef.label}`}
      className={
        compact
          ? "inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-[6px] border border-[var(--line)] bg-[var(--surface)]/75 text-[var(--ink)] hover:border-[var(--accent)] hover:bg-[var(--surface)] transition-all cursor-pointer shrink-0 font-mono text-[0.7rem]"
          : "inline-flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] border border-[var(--line)] bg-[var(--surface)]/75 text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--accent)] hover:bg-[var(--surface)] transition-all cursor-pointer font-mono text-[0.72rem]"
      }
    >
      <Palette size={13} strokeWidth={1.85} className="text-[var(--accent)] shrink-0" />
      {!compact && <span className="text-[var(--ink)]">{activeDef.label}</span>}
      <span
        aria-hidden="true"
        className="w-2 h-2 rounded-full shrink-0 ring-1 ring-white/25 transition-colors"
        style={{ backgroundColor: activeDef.accent }}
      />
    </button>
  );
}
