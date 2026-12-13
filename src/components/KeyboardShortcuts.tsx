import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { applyStudioTheme, getNextTheme, readCurrentTheme } from "@lib/theme";

const SHORTCUTS = [
  { keys: ["?"], label: "Toggle keyboard shortcuts" },
  { keys: ["T"], label: "Switch dark palette theme" },
  { keys: ["/"], label: "Focus search on Writing index" },
  { keys: ["←", "→"], label: "Navigate images inside Lightbox" },
  { keys: ["Esc"], label: "Close modal or Lightbox" },
];

export default function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) ||
          target.isContentEditable);

      if (e.key === "Escape" && open) {
        e.preventDefault();
        setOpen(false);
        return;
      }

      if (isInput || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "?") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key.toLowerCase() === "t") {
        e.preventDefault();
        const next = getNextTheme(readCurrentTheme());
        applyStudioTheme(next);
      } else if (e.key === "/") {
        const searchInput = document.getElementById("blog-search-input") as HTMLInputElement | null;
        if (searchInput) {
          e.preventDefault();
          searchInput.focus();
          searchInput.select();
        }
      }
    };

    const onOpenEvent = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("studio:open-shortcuts", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("studio:open-shortcuts", onOpenEvent);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-[4px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-[10px] border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] p-6 shadow-[0_24px_64px_rgba(0,0,0,0.65)]"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--line)]">
          <div>
            <p className="mono text-[11px] uppercase tracking-wider text-[var(--accent)] m-0">
              Navigation
            </p>
            <h2 className="serif text-xl font-medium text-[var(--ink)] m-0 mt-0.5">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close shortcuts"
            className="p-1.5 rounded-sm border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>

        <ul className="space-y-2.5 m-0 p-0 list-none">
          {SHORTCUTS.map((item) => (
            <li
              key={item.label}
              className="flex items-center justify-between gap-4 py-1 text-sm"
            >
              <span className="text-[var(--ink)]">{item.label}</span>
              <span className="flex items-center gap-1 shrink-0">
                {item.keys.map((k) => (
                  <kbd
                    key={k}
                    className="mono inline-flex items-center justify-center min-w-[1.65rem] h-6 px-1.5 text-xs rounded-sm border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]"
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 pt-3 border-t border-[var(--line)] flex items-center justify-between mono text-[11px] text-[var(--muted)]">
          <span>Asymmetric Studio</span>
          <span>Press Esc to close</span>
        </div>
      </div>
    </div>
  );
}
