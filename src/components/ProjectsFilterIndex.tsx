import { useMemo, useState } from "react";

export interface SerializedProject {
  id: string;
  title: string;
  slug: string;
  description: string;
  tags: string[];
  pubDateIso: string;
  version?: string;
}

interface Props {
  projects: SerializedProject[];
}

export default function ProjectsFilterIndex({ projects }: Props) {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const topicEntries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      for (const tag of p.tags) {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedTags.length === 0) return projects;
    return projects.filter((p) => {
      const lower = p.tags.map((t) => t.toLowerCase());
      return selectedTags.some((t) => lower.includes(t));
    });
  }, [projects, selectedTags]);

  const toggleTag = (lower: string) => {
    setSelectedTags((prev) =>
      prev.includes(lower) ? prev.filter((t) => t !== lower) : [...prev, lower]
    );
  };

  return (
    <div className="space-y-8">
      {topicEntries.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pb-5 border-b border-[var(--line)]">
          <span className="mono text-[11px] uppercase tracking-wider text-[var(--muted)] mr-1">
            Topics:
          </span>
          {topicEntries.map(([tag, count]) => {
            const lower = tag.toLowerCase();
            const active = selectedTags.includes(lower);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(lower)}
                className={`mono text-[11px] px-2 py-0.5 rounded-xs border transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--accent)] bg-[var(--surface-2)] text-[var(--accent)] font-medium"
                    : "border-[var(--line)] bg-transparent text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--accent)]"
                }`}
              >
                {tag} ({count})
              </button>
            );
          })}
          {selectedTags.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedTags([])}
              className="mono text-[11px] text-[var(--accent)] hover:underline ml-1 bg-transparent border-0 p-0 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((project) => {
          const year = new Date(project.pubDateIso).getFullYear();
          return (
            <a
              key={project.id}
              href={`/project/${project.slug}`}
              className="group flex flex-col justify-between p-5 rounded-sm border border-[var(--line)] bg-[var(--surface)]/45 hover:bg-[var(--surface)] hover:border-[var(--accent)] transition-colors no-underline"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h2 className="serif text-xl font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors m-0 leading-snug">
                    {project.title}
                  </h2>
                  <span className="mono text-xs text-[var(--muted)] shrink-0 mt-0.5">
                    {project.version ? `v${project.version}` : year} ↗
                  </span>
                </div>
                <p className="text-sm text-[var(--muted)] line-clamp-2 m-0 leading-relaxed">
                  {project.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-4 pt-3 border-t border-[var(--line)]">
                {project.tags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="mono text-[11px] text-[var(--muted)] px-1.5 py-0.5 rounded-xs bg-[var(--surface)] border border-[var(--line)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
