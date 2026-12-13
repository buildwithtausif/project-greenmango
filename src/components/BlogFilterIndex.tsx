import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

export type BlogFormat = "essay" | "rough-notes" | "build-log";

export interface SerializedBlogPost {
  id: string;
  title: string;
  slug: string;
  description: string;
  tags: string[];
  format: BlogFormat;
  pubDateIso: string;
  readTimeMinutes: number;
}

interface Props {
  posts: SerializedBlogPost[];
}

const FORMAT_LABELS: Record<BlogFormat, string> = {
  essay: "Essay",
  "rough-notes": "Rough Notes",
  "build-log": "Build Log",
};

const FORMAT_OPTIONS: { value: "all" | BlogFormat; label: string }[] = [
  { value: "all", label: "All" },
  { value: "essay", label: "Essay" },
  { value: "rough-notes", label: "Rough Notes" },
  { value: "build-log", label: "Build Log" },
];

export default function BlogFilterIndex({ posts }: Props) {
  const [query, setQuery] = useState("");
  const [selectedFormat, setSelectedFormat] = useState<"all" | BlogFormat>("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const topicEntries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      for (const tag of post.tags) {
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedFormat !== "all" && post.format !== selectedFormat) {
        return false;
      }
      if (selectedTags.length > 0) {
        const lowerTags = post.tags.map((t) => t.toLowerCase());
        const hasAny = selectedTags.some((t) => lowerTags.includes(t));
        if (!hasAny) return false;
      }
      if (q) {
        const haystack = `${post.title} ${post.description} ${post.tags.join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [posts, query, selectedFormat, selectedTags]);

  const groupedByYear = useMemo(() => {
    const groups = new Map<number, SerializedBlogPost[]>();
    for (const post of filteredPosts) {
      const year = new Date(post.pubDateIso).getFullYear() || new Date().getFullYear();
      const list = groups.get(year) || [];
      list.push(post);
      groups.set(year, list);
    }
    return Array.from(groups.entries()).sort((a, b) => b[0] - a[0]);
  }, [filteredPosts]);

  const toggleTag = (tagLower: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagLower) ? prev.filter((t) => t !== tagLower) : [...prev, tagLower]
    );
  };

  const hasFilters = query.trim().length > 0 || selectedFormat !== "all" || selectedTags.length > 0;

  return (
    <div className="space-y-8">
      {/* Filter Controls */}
      <div className="space-y-4 pb-6 border-b border-[var(--line)]">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-0">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
            />
            <input
              id="blog-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search writing… (press /)"
              aria-label="Search writing"
              className="w-full pl-9 pr-8 py-2 text-sm rounded-sm border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer bg-transparent border-0 p-0.5"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Format Segmented Filter */}
          <div
            role="group"
            aria-label="Filter by format"
            className="flex flex-wrap items-center gap-1.5 shrink-0"
          >
            {FORMAT_OPTIONS.map((opt) => {
              const active = selectedFormat === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSelectedFormat(opt.value)}
                  className={`mono text-xs px-2.5 py-1.5 rounded-sm border transition-colors cursor-pointer ${
                    active
                      ? "border-[var(--accent)] bg-[var(--surface-2)] text-[var(--accent)] font-medium"
                      : "border-[var(--line)] bg-transparent text-[var(--muted)] hover:text-[var(--ink)] hover:border-[var(--accent)]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Topics Row */}
        {topicEntries.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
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
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedFormat("all");
                  setSelectedTags([]);
                }}
                className="mono text-[11px] text-[var(--accent)] hover:underline ml-1 bg-transparent border-0 p-0 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        )}
      </div>

      {/* Year-Grouped Minimal Post Rows */}
      {groupedByYear.length === 0 ? (
        <div className="rounded-sm border border-dashed border-[var(--line)] bg-[var(--surface)]/40 p-8 text-center">
          <p className="text-sm text-[var(--ink)] m-0">
            No matching writing found.
          </p>
          <p className="mono text-xs text-[var(--muted)] mt-1.5 mb-0">
            Try clearing your search or switching formats.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {groupedByYear.map(([year, yearPosts]) => (
            <section key={year} aria-label={`Posts from ${year}`}>
              <div className="flex items-baseline justify-between pb-2 border-b border-[var(--line)]">
                <h2 className="mono text-xs uppercase tracking-wider text-[var(--muted)] m-0 font-medium">
                  {year}
                </h2>
                <span className="mono text-[11px] text-[var(--muted)]">
                  {yearPosts.length} {yearPosts.length === 1 ? "entry" : "entries"}
                </span>
              </div>

              <ul className="divide-y divide-[var(--line)] m-0 p-0 list-none">
                {yearPosts.map((post) => {
                  const dateFormatted = post.pubDateIso.slice(0, 10);
                  return (
                    <li key={post.id}>
                      <a
                        href={`/blog/${post.slug}`}
                        className="group block py-4 px-2 -mx-2 rounded-sm hover:bg-[var(--surface)] transition-colors no-underline"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 sm:gap-6">
                          <h3 className="serif text-lg sm:text-xl font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors m-0">
                            {post.title}
                          </h3>
                          <div className="mono text-xs text-[var(--muted)] shrink-0 flex items-center gap-2">
                            <span>{FORMAT_LABELS[post.format]}</span>
                            <span>·</span>
                            <time dateTime={post.pubDateIso}>{dateFormatted}</time>
                            <span>·</span>
                            <span>{post.readTimeMinutes}m</span>
                          </div>
                        </div>
                        {post.description && (
                          <p className="text-sm text-[var(--muted)] mt-1.5 mb-0 line-clamp-1 leading-relaxed">
                            {post.description}
                          </p>
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      {/* Graceful Low-Count Colophon */}
      {posts.length <= 2 && (
        <div className="rounded-sm border border-dashed border-[var(--line)] px-5 py-4 flex items-center justify-between gap-4">
          <span className="mono text-xs text-[var(--muted)]">
            More notes in progress
          </span>
          <a
            href="/rss.xml"
            className="mono text-xs text-[var(--accent)] hover:underline no-underline shrink-0"
          >
            Subscribe via RSS →
          </a>
        </div>
      )}
    </div>
  );
}
