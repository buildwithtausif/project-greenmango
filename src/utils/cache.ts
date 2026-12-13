export interface EdgeCacheOptions {
  sMaxAgeSeconds?: number;
  staleWhileRevalidateSeconds?: number;
}

/**
 * Configures CDN edge caching with stale-while-revalidate on on-demand SSR HTML responses
 * in production, while bypassing caching in local development so CMS edits show immediately.
 */
export function setEdgeCacheHeaders(
  headers: Headers,
  { sMaxAgeSeconds = 3600, staleWhileRevalidateSeconds = 86400 }: EdgeCacheOptions = {}
): void {
  if (import.meta.env.DEV) {
    headers.set("Cache-Control", "no-store, must-revalidate");
    return;
  }
  const value = `public, max-age=0, s-maxage=${sMaxAgeSeconds}, stale-while-revalidate=${staleWhileRevalidateSeconds}`;
  headers.set("Cache-Control", value);
  headers.set("CDN-Cache-Control", value);
}
