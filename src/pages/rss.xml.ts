import type { APIRoute } from "astro";
import rss from "@astrojs/rss";
import { getAllBlogSummaries, getResolvedSiteSettings } from "@lib/cms/queries";
import { setEdgeCacheHeaders } from "@utils/cache";

export const prerender = false;

export const GET: APIRoute = async ({ site, url }) => {
  const [posts, settings] = await Promise.all([
    getAllBlogSummaries(),
    getResolvedSiteSettings(),
  ]);

  const origin = (site ? site.toString() : url.origin).replace(/\/$/, "");

  const response = await rss({
    title: settings.siteTitle || `${settings.brandName} – Writing`,
    description:
      settings.siteDescription ||
      "Essays, rough notes, and build logs by Tausif Alam.",
    site: origin,
    items: posts.map((post) => ({
      title: post.title,
      pubDate: post.pubDate,
      description: post.description,
      link: `/blog/${post.slug}`,
      categories: post.tags,
    })),
    customData: `<language>en-us</language>`,
  });

  const headers = new Headers(response.headers);
  headers.set("Content-Type", "application/rss+xml; charset=utf-8");
  setEdgeCacheHeaders(headers, { sMaxAgeSeconds: 3600, staleWhileRevalidateSeconds: 86400 });

  return new Response(response.body, {
    status: 200,
    headers,
  });
};
