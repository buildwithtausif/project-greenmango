import fs from "node:fs";
import path from "node:path";
import satori, { type Font } from "satori";
import { Resvg } from "@resvg/resvg-js";

export interface OGImageOptions {
  title: string;
  description?: string;
  category?: string;
  path?: string;
  tags?: string[];
  ctaText?: string;
  date?: string;
  readTimeMinutes?: number;
}

let cachedFonts: Font[] | null = null;
let cachedLogoDataUri: string | null = null;

function readFirstExisting(candidates: string[]): Buffer {
  for (const p of candidates) {
    if (fs.existsSync(p)) {
      return fs.readFileSync(p);
    }
  }
  throw new Error(`Required OG asset not found in candidates: ${candidates.join(", ")}`);
}

function getFonts(): Font[] {
  if (cachedFonts) return cachedFonts;

  const cwd = process.cwd();
  const load = (file: string, pkgSubPath: string) =>
    readFirstExisting([
      path.join(cwd, "src", "res", "fonts", file),
      path.join(cwd, "node_modules", pkgSubPath, file),
    ]);

  cachedFonts = [
    {
      name: "Newsreader",
      data: load("newsreader-latin-400-normal.woff", "@fontsource/newsreader/files"),
      weight: 400,
      style: "normal",
    },
    {
      name: "Newsreader",
      data: load("newsreader-latin-500-normal.woff", "@fontsource/newsreader/files"),
      weight: 500,
      style: "normal",
    },
    {
      name: "IBM Plex Mono",
      data: load("ibm-plex-mono-latin-400-normal.woff", "@fontsource/ibm-plex-mono/files"),
      weight: 400,
      style: "normal",
    },
    {
      name: "IBM Plex Mono",
      data: load("ibm-plex-mono-latin-500-normal.woff", "@fontsource/ibm-plex-mono/files"),
      weight: 500,
      style: "normal",
    },
  ];

  return cachedFonts;
}

function getLogoDataUri(): string | null {
  if (cachedLogoDataUri) return cachedLogoDataUri;

  const cwd = process.cwd();
  const candidates = [
    path.join(cwd, "public", "withbgtxt.svg"),
    path.join(cwd, "dist", "client", "withbgtxt.svg"),
  ];

  for (const p of candidates) {
    if (fs.existsSync(p)) {
      const svgBuffer = fs.readFileSync(p);
      const rendered = new Resvg(svgBuffer, {
        fitTo: { mode: "width", value: 160 },
      }).render();
      cachedLogoDataUri = `data:image/png;base64,${Buffer.from(rendered.asPng()).toString("base64")}`;
      return cachedLogoDataUri;
    }
  }
  return null;
}

function truncateText(text: string, maxLen: number): string {
  const clean = text.trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export async function renderOGImage(options: OGImageOptions): Promise<Buffer> {
  const {
    title,
    description = "",
    category = "WRITING",
    path: routePath = "",
    tags = [],
    date,
    readTimeMinutes,
  } = options;

  const fonts = getFonts();
  const logoUri = getLogoDataUri();

  const headerLocation = routePath ? `bycsx / ${routePath}` : "bycsx";
  const displayTitle = truncateText(title, 96);
  const displayDesc = description ? truncateText(description, 155) : "";
  const titleSize = displayTitle.length > 56 ? 48 : displayTitle.length > 36 ? 56 : 64;

  const metaParts: string[] = ["bycsx"];
  if (date) metaParts.push(date);
  if (typeof readTimeMinutes === "number" && readTimeMinutes > 0) {
    metaParts.push(`${readTimeMinutes} min read`);
  }

  const displayTags = tags
    .slice(0, 3)
    .map((t) => `#${t.replace(/^#/, "")}`)
    .join("   ");

  const element: any = {
    type: "div",
    props: {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#080710",
        padding: "36px",
        fontFamily: "Newsreader",
        color: "#F5F3F8",
      },
      children: {
        type: "div",
        props: {
          style: {
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "row",
            border: "1px solid #2A224A",
            backgroundColor: "#110F22",
          },
          children: [
            // Palette accent stripe on left edge (True Azure -> Indigo Bloom -> Hot Pink -> Lime Cream)
            {
              type: "div",
              props: {
                style: {
                  width: "10px",
                  height: "100%",
                  display: "flex",
                  background: "linear-gradient(180deg, #1800AE 0%, #5F3EB6 38%, #F369B7 72%, #C2F774 100%)",
                  flexShrink: 0,
                },
              },
            },
            // Main editorial card interior
            {
              type: "div",
              props: {
                style: {
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  padding: "46px 54px",
                },
                children: [
                  // Top bar: brand lockup + section badge
                  {
                    type: "div",
                    props: {
                      style: {
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingBottom: "24px",
                        borderBottom: "1px solid #2A224A",
                      },
                      children: [
                        {
                          type: "div",
                          props: {
                            style: {
                              display: "flex",
                              flexDirection: "row",
                              alignItems: "center",
                              gap: "18px",
                            },
                            children: [
                              ...(logoUri
                                ? [
                                    {
                                      type: "img",
                                      props: {
                                        src: logoUri,
                                        width: 58,
                                        height: 58,
                                        style: {
                                          borderRadius: "6px",
                                          border: "1px solid #5F3EB6",
                                        },
                                      },
                                    },
                                  ]
                                : []),
                              {
                                type: "div",
                                props: {
                                  style: {
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "4px",
                                  },
                                  children: [
                                    {
                                      type: "span",
                                      props: {
                                        style: {
                                          fontFamily: "IBM Plex Mono",
                                          fontSize: "20px",
                                          fontWeight: 500,
                                          color: "#F5F3F8",
                                        },
                                        children: headerLocation,
                                      },
                                    },
                                    {
                                      type: "span",
                                      props: {
                                        style: {
                                          fontFamily: "IBM Plex Mono",
                                          fontSize: "14px",
                                          color: "#D1B3BD",
                                        },
                                        children: "Tausif Alam · Asymmetric Studio",
                                      },
                                    },
                                  ],
                                },
                              },
                            ],
                          },
                        },
                        {
                          type: "div",
                          props: {
                            style: {
                              display: "flex",
                              alignItems: "center",
                              padding: "6px 14px",
                              border: "1px solid #5F3EB6",
                              backgroundColor: "#191532",
                              borderRadius: "4px",
                              fontFamily: "IBM Plex Mono",
                              fontSize: "14px",
                              fontWeight: 500,
                              letterSpacing: "0.08em",
                              color: "#C2F774",
                            },
                            children: category.toUpperCase(),
                          },
                        },
                      ],
                    },
                  },

                  // Center editorial headline + excerpt
                  {
                    type: "div",
                    props: {
                      style: {
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        gap: "18px",
                        paddingTop: "12px",
                        paddingBottom: "12px",
                      },
                      children: [
                        {
                          type: "div",
                          props: {
                            style: {
                              display: "flex",
                              fontFamily: "Newsreader",
                              fontSize: `${titleSize}px`,
                              fontWeight: 500,
                              lineHeight: 1.12,
                              letterSpacing: "-0.02em",
                              color: "#F5F3F8",
                            },
                            children: displayTitle,
                          },
                        },
                        ...(displayDesc
                          ? [
                              {
                                type: "div",
                                props: {
                                  style: {
                                    display: "flex",
                                    fontFamily: "IBM Plex Mono",
                                    fontSize: "18px",
                                    lineHeight: 1.5,
                                    color: "#D1B3BD",
                                  },
                                  children: displayDesc,
                                },
                              },
                            ]
                          : []),
                      ],
                    },
                  },

                  // Bottom metadata hairline bar
                  {
                    type: "div",
                    props: {
                      style: {
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingTop: "20px",
                        borderTop: "1px solid #2A224A",
                        fontFamily: "IBM Plex Mono",
                        fontSize: "15px",
                        color: "#D1B3BD",
                      },
                      children: [
                        {
                          type: "span",
                          props: {
                            children: metaParts.join(" · "),
                          },
                        },
                        {
                          type: "span",
                          props: {
                            style: {
                              color: "#F369B7",
                            },
                            children: displayTags || category.toUpperCase(),
                          },
                        },
                      ],
                    },
                  },
                ],
              },
            },
          ],
        },
      },
    },
  };

  const svg = await satori(element, {
    width: 1200,
    height: 630,
    fonts,
  });

  const png = new Resvg(svg, {
    fitTo: { mode: "width", value: 1200 },
  })
    .render()
    .asPng();

  return Buffer.from(png);
}
