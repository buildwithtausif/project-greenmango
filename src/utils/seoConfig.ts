import type { ImageMetadata } from "astro";
import type { SeoMeta } from "@lib/cms/types";

export interface SEOProps {
  title: string;
  desc?: string;
  keywords?: string;
  image?: ImageMetadata;
  imageUrl?: string;
  imageAlt?: string;
  type?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  twitterCard?: "summary_large_image" | "summary";
  publishedTime?: string;
  modifiedTime?: string;
  authorName?: string;
}

export const globalSEO: SEOProps = {
  title: "Tausif Alam – Backend & Full Stack Developer",
  desc: "Backend-focused engineer building scalable apps with Node.js and PostgreSQL. Explore Tausif Alam’s projects and writing.",
  keywords:
    "Tausif Alam, buildwithtausif, bycsx, backend developer, Node.js developer, full stack developer, PostgreSQL, system design, software engineer India",
  type: "website",
  imageUrl: "/og/index.png",
  twitterCard: "summary_large_image",
};

export const pageSEOConfig: Record<string, Partial<SEOProps>> = {
  "/projects": {
    title: "Made – Tausif Alam | Projects & Case Studies",
    desc: "Explore Tausif Alam’s projects, from backend systems to full stack apps built with Node.js, PostgreSQL, and modern web tech.",
    imageUrl: "/og/projects.png",
  },
  "/blog": {
    title: "Thought – Tausif Alam | Writing & Rough Notes",
    desc: "Essays, rough notes, and build logs by Tausif Alam on coding, system design, decisions, and lessons from building software.",
    keywords:
      "Tausif Alam blog, bycsx, developer blog, system design, Node.js blog, backend development, programming insights, buildwithtausif",
    imageUrl: "/og/blog.png",
  },
  "/about": {
    title: "About – Tausif Alam | bycsx",
    desc: "Background, education, and studio colophon for Tausif Alam (bycsx).",
    imageUrl: "/og/about.png",
  },
};

export function getSEOForPath(pathname: string): SEOProps {
  const normalizedPath = pathname.replace(/\/$/, "") || "/";
  const matchedSEO = pageSEOConfig[normalizedPath] || {};

  let dynamicOgPath = "/og/index.png";
  if (normalizedPath === "/blog") {
    dynamicOgPath = "/og/blog.png";
  } else if (normalizedPath === "/projects") {
    dynamicOgPath = "/og/projects.png";
  } else if (normalizedPath === "/about") {
    dynamicOgPath = "/og/about.png";
  } else if (normalizedPath.startsWith("/blog/")) {
    const slug = normalizedPath.replace("/blog/", "");
    dynamicOgPath = `/og/blog/${slug}.png`;
  } else if (normalizedPath.startsWith("/project/")) {
    const slug = normalizedPath.replace("/project/", "");
    dynamicOgPath = `/og/project/${slug}.png`;
  } else if (normalizedPath === "/404") {
    dynamicOgPath = "/og/404.png";
  }

  return {
    ...globalSEO,
    imageUrl: dynamicOgPath,
    ...matchedSEO,
  };
}

export function resolveCmsSeo(
  pathname: string,
  base: Partial<SEOProps>,
  cmsSeo?: SeoMeta | null,
  versionStamp?: string
): SEOProps {
  const pathDefaults = getSEOForPath(pathname);
  const baseImageUrl =
    base.imageUrl ||
    (versionStamp && pathDefaults.imageUrl
      ? `${pathDefaults.imageUrl}?v=${encodeURIComponent(versionStamp)}`
      : pathDefaults.imageUrl);

  const resolvedImageUrl =
    cmsSeo?.ogImageMode === "custom" && cmsSeo.ogImageUrl
      ? cmsSeo.ogImageUrl
      : baseImageUrl;

  return {
    ...pathDefaults,
    ...base,
    title: cmsSeo?.metaTitle || base.title || pathDefaults.title,
    desc: cmsSeo?.metaDescription || base.desc || pathDefaults.desc,
    keywords:
      cmsSeo?.keywords && cmsSeo.keywords.length > 0
        ? cmsSeo.keywords.join(", ")
        : base.keywords || pathDefaults.keywords,
    canonicalUrl: cmsSeo?.canonicalUrl || base.canonicalUrl,
    noIndex: Boolean(cmsSeo?.noIndex),
    type: cmsSeo?.ogType || base.type || "article",
    imageUrl: resolvedImageUrl,
    imageAlt: cmsSeo?.ogImageAlt || cmsSeo?.metaTitle || base.title || pathDefaults.title,
    twitterCard: cmsSeo?.twitterCard || base.twitterCard || "summary_large_image",
  };
}
