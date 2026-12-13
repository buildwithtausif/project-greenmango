import { defineType, defineField, defineArrayMember } from "sanity";

export const siteSeoSettings = defineType({
  name: "siteSeoSettings",
  title: "Site Settings, Nav & Colophon",
  type: "document",
  fieldsets: [
    { name: "brand", title: "Brand & Left Rail", options: { collapsible: true, collapsed: false } },
    { name: "navigation", title: "Navigation Links", options: { collapsible: true, collapsed: false } },
    { name: "colophon", title: "Footer & About Colophon", options: { collapsible: true, collapsed: false } },
    { name: "socials", title: "Social Links & RSS", options: { collapsible: true, collapsed: false } },
    { name: "seo", title: "SEO & Open Graph", options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    defineField({
      name: "brandName",
      title: "Brand Label",
      type: "string",
      fieldset: "brand",
      initialValue: "bycsx",
      description: "Visible brand wordmark in the left rail and mobile header.",
    }),
    defineField({
      name: "railBio",
      title: "Left Rail Short Bio",
      type: "text",
      rows: 2,
      fieldset: "brand",
      initialValue: "Software engineer exploring systems, minimal web tools, and tactile interfaces.",
      description: "Concise 1-2 sentence bio shown in the desktop left rail.",
    }),
    defineField({
      name: "navItems",
      title: "Navigation Items",
      type: "array",
      fieldset: "navigation",
      description: "Controls the main navigation links (Resume is intentionally excluded from main nav).",
      of: [
        defineArrayMember({
          type: "object",
          name: "navItem",
          title: "Navigation Link",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "href",
              title: "Path or URL",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "order",
              title: "Sort Order",
              type: "number",
              initialValue: 1,
            }),
            defineField({
              name: "isExternal",
              title: "Open in New Tab",
              type: "boolean",
              initialValue: false,
            }),
            defineField({
              name: "enabled",
              title: "Enabled",
              type: "boolean",
              initialValue: true,
            }),
          ],
          preview: {
            select: { title: "label", subtitle: "href", enabled: "enabled" },
            prepare({ title, subtitle, enabled }) {
              return {
                title: enabled === false ? `[Hidden] ${title}` : title,
                subtitle,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "colophonText",
      title: "Footer Colophon Text",
      type: "string",
      fieldset: "colophon",
      initialValue: "bycsx · CC BY-NC-SA 4.0",
      description: "Quiet license/colophon line displayed in the site-wide footer.",
    }),
    defineField({
      name: "aboutColophonHeading",
      title: "About Colophon Section Heading",
      type: "string",
      fieldset: "colophon",
      initialValue: "About & Colophon",
    }),
    defineField({
      name: "aboutColophonBody",
      title: "About Colophon Description",
      type: "text",
      rows: 3,
      fieldset: "colophon",
      initialValue:
        "This is my personal studio on the web—built to stay quiet, fast, and durable. Education details and formal background live here so the front page stays focused on ideas and code.",
      description: "Paragraph displayed beside the CSX studio mark on /about.",
    }),
    defineField({
      name: "aboutColophonMeta",
      title: "About Colophon Typeface / Stack Note",
      type: "string",
      fieldset: "colophon",
      initialValue: "Typeset in Newsreader, Plus Jakarta Sans & IBM Plex Mono.",
      description: "Monospace colophon credit line below the description on /about.",
    }),
    defineField({
      name: "enableRss",
      title: "Show RSS Link & Feed Discovery",
      type: "boolean",
      fieldset: "socials",
      initialValue: true,
    }),
    defineField({
      name: "footerSocials",
      title: "Footer & Rail Social Links",
      type: "object",
      fieldset: "socials",
      options: { collapsible: false },
      fields: [
        defineField({ name: "github", title: "GitHub URL", type: "url" }),
        defineField({ name: "x", title: "X / Twitter URL", type: "url" }),
        defineField({ name: "linkedin", title: "LinkedIn URL", type: "url" }),
        defineField({ name: "email", title: "Email Address", type: "string" }),
      ],
    }),
    defineField({
      name: "siteTitle",
      title: "Default Site Title",
      type: "string",
      fieldset: "seo",
      initialValue: "Tausif Alam – Backend & Full Stack Developer",
    }),
    defineField({
      name: "siteDescription",
      title: "Default Meta Description",
      type: "text",
      rows: 3,
      fieldset: "seo",
      initialValue:
        "Backend-focused engineer building scalable apps with Node.js and PostgreSQL. Explore Tausif Alam’s projects and portfolio.",
    }),
    defineField({
      name: "defaultKeywords",
      title: "Default Keywords",
      type: "array",
      fieldset: "seo",
      of: [{ type: "string" }],
      options: { layout: "tags" },
    }),
    defineField({
      name: "homeSeo",
      title: "Home Page SEO & OG",
      type: "seoMeta",
      fieldset: "seo",
    }),
    defineField({
      name: "blogIndexSeo",
      title: "Blog Index SEO & OG",
      type: "seoMeta",
      fieldset: "seo",
    }),
    defineField({
      name: "projectsIndexSeo",
      title: "Projects Index SEO & OG",
      type: "seoMeta",
      fieldset: "seo",
    }),
  ],
});
