import type { Metadata } from "next";
import { cache } from "react";

const WORDPRESS_ORIGIN =
  process.env.WORDPRESS_URL || "https://iota.lizaland.de";
export const SITE_NAME = "Moon Gallery";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://moongallery.eu";

export type WordPressSeoData = {
  title: string | null;
  description: string | null;
  canonical: string | null;
  robots: string | null;
  siteName: string | null;
  locale: string | null;
  openGraphTitle: string | null;
  openGraphDescription: string | null;
  openGraphImage: string | null;
  openGraphType: string | null;
  twitterCard: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  twitterImage: string | null;
  alternateLanguages: Record<string, string>;
  schema: unknown | null;
};

const OPEN_GRAPH_TYPES = [
  "article",
  "book",
  "music.song",
  "music.album",
  "music.playlist",
  "music.radio_station",
  "profile",
  "website",
  "video.tv_show",
  "video.other",
  "video.movie",
  "video.episode",
] as const;
const TWITTER_CARDS = [
  "summary",
  "summary_large_image",
  "app",
  "player",
] as const;

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (entity, value: string) => {
      const codePoint = Number(value);
      return codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : entity;
    })
    .replace(/&#x([0-9a-f]+);/gi, (entity, value: string) => {
      const codePoint = Number.parseInt(value, 16);
      return codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : entity;
    })
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function getAttribute(tag: string, name: string): string | null {
  const match = tag.match(
    new RegExp(
      `(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`,
      "i",
    ),
  );
  const value = match?.[1] ?? match?.[2] ?? match?.[3];

  return value === undefined ? null : decodeHtmlEntities(value);
}

function getMetaContent(
  metaTags: string[],
  attribute: "name" | "property",
  key: string,
): string | null {
  const tag = metaTags.find(
    (candidate) =>
      getAttribute(candidate, attribute)?.toLowerCase() === key.toLowerCase(),
  );

  return tag ? getAttribute(tag, "content") : null;
}

function parseJsonLd(head: string): unknown | null {
  const scripts = Array.from(
    head.matchAll(
      /<script\b([^>]*type=["']application\/ld\+json["'][^>]*)>([\s\S]*?)<\/script>/gi,
    ),
  );
  const yoastScript =
    scripts.find(([, attributes]) =>
      attributes?.toLowerCase().includes("yoast-schema-graph"),
    ) ??
    scripts[0];
  const rawData = yoastScript?.[2]?.trim().replace(/^<!--|-->$/g, "").trim();

  if (!rawData) {
    return null;
  }

  try {
    return JSON.parse(rawData) as unknown;
  } catch (error) {
    throw new Error("WordPress returned invalid JSON-LD in its page head.", {
      cause: error,
    });
  }
}

function parseWordPressSeo(html: string): WordPressSeoData {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];

  if (!head) {
    throw new Error("WordPress page response did not contain a document head.");
  }

  const metaTags = Array.from(head.matchAll(/<meta\b[^>]*>/gi), ([tag]) => tag);
  const linkTags = Array.from(head.matchAll(/<link\b[^>]*>/gi), ([tag]) => tag);
  const title = head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? null;
  const canonicalTag = linkTags.find(
    (tag) => getAttribute(tag, "rel")?.toLowerCase() === "canonical",
  );
  const alternateLanguages = Object.fromEntries(
    linkTags.flatMap((tag) => {
      const language = getAttribute(tag, "hreflang");
      const href = getAttribute(tag, "href");

      return language && href ? [[language, href]] : [];
    }),
  );

  return {
    title: title ? decodeHtmlEntities(title.replace(/<[^>]*>/g, "").trim()) : null,
    description: getMetaContent(metaTags, "name", "description"),
    canonical: canonicalTag ? getAttribute(canonicalTag, "href") : null,
    robots: getMetaContent(metaTags, "name", "robots"),
    siteName: getMetaContent(metaTags, "property", "og:site_name"),
    locale: getMetaContent(metaTags, "property", "og:locale"),
    openGraphTitle: getMetaContent(metaTags, "property", "og:title"),
    openGraphDescription: getMetaContent(metaTags, "property", "og:description"),
    openGraphImage: getMetaContent(metaTags, "property", "og:image"),
    openGraphType: getMetaContent(metaTags, "property", "og:type"),
    twitterCard: getMetaContent(metaTags, "name", "twitter:card"),
    twitterTitle: getMetaContent(metaTags, "name", "twitter:title"),
    twitterDescription: getMetaContent(metaTags, "name", "twitter:description"),
    twitterImage: getMetaContent(metaTags, "name", "twitter:image"),
    alternateLanguages,
    schema: parseJsonLd(head),
  };
}

async function fetchWordPressSeo(uri: string): Promise<WordPressSeoData | null> {
  const response = await fetch(new URL(uri, WORDPRESS_ORIGIN), {
    next: {
      revalidate: 60,
    },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`WordPress SEO request failed with status ${response.status}`);
  }

  return parseWordPressSeo(await response.text());
}

export const getWordPressSeoByUri = cache(fetchWordPressSeo);

function stripTrackingParameters(value: string): string {
  const url = new URL(value, SITE_URL);
  const wordpressOrigin = new URL(WORDPRESS_ORIGIN).origin;
  const publicSiteUrl = new URL(SITE_URL);

  if (url.origin === wordpressOrigin) {
    url.protocol = publicSiteUrl.protocol;
    url.host = publicSiteUrl.host;
  }

  for (const key of [...url.searchParams.keys()]) {
    const normalizedKey = key.toLowerCase();
    if (
      normalizedKey.startsWith("utm_") ||
      [
        "fbclid",
        "gclid",
        "dclid",
        "msclkid",
        "gbraid",
        "wbraid",
        "igshid",
        "yclid",
        "twclid",
        "ttclid",
        "gad_source",
        "gclsrc",
        "mc_cid",
        "mc_eid",
      ].includes(normalizedKey)
    ) {
      url.searchParams.delete(key);
    }
  }

  return url.toString();
}

function toAbsoluteImageUrl(
  value: string | null | undefined,
): string | undefined {
  if (!value) {
    return undefined;
  }

  return new URL(value, WORDPRESS_ORIGIN).toString();
}

function plainText(value: string | null | undefined): string {
  return decodeHtmlEntities(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getFallbackDescription(value: string | null | undefined): string | undefined {
  const text = plainText(value);

  if (!text) {
    return undefined;
  }

  return text.length > 160 ? `${text.slice(0, 157).trimEnd()}...` : text;
}

function getMetadataOpenGraphType(
  value: string | null | undefined,
): (typeof OPEN_GRAPH_TYPES)[number] {
  const normalizedValue = value?.toLowerCase();

  return OPEN_GRAPH_TYPES.find((type) => type === normalizedValue) ?? "website";
}

function getTwitterCard(
  value: string | null | undefined,
): (typeof TWITTER_CARDS)[number] {
  const normalizedValue = value?.toLowerCase();

  return TWITTER_CARDS.find((card) => card === normalizedValue) ??
    "summary_large_image";
}

export function createWordPressMetadata({
  fallbackDescription,
  fallbackImage,
  pageTitle,
  path,
  seo,
}: {
  fallbackDescription?: string | null;
  fallbackImage?: string | null;
  pageTitle: string | null;
  path: string;
  seo: WordPressSeoData | null;
}): Metadata {
  const siteName = seo?.siteName || SITE_NAME;
  const title =
    seo?.title ||
    (plainText(pageTitle)
      ? `${plainText(pageTitle)} | ${siteName}`
      : siteName);
  const description =
    seo?.description || getFallbackDescription(fallbackDescription);
  const canonical = stripTrackingParameters(
    seo?.canonical || new URL(path, SITE_URL).toString(),
  );
  const ogImage =
    toAbsoluteImageUrl(seo?.openGraphImage) ??
    toAbsoluteImageUrl(seo?.twitterImage) ??
    toAbsoluteImageUrl(fallbackImage ?? null);
  const twitterImage =
    toAbsoluteImageUrl(seo?.twitterImage) ?? ogImage;
  const alternateLanguages = Object.fromEntries(
    Object.entries(seo?.alternateLanguages ?? {}).map(([language, url]) => [
      language,
      stripTrackingParameters(url),
    ]),
  );

  return {
    title,
    description,
    ...(seo?.robots ? { robots: seo.robots } : {}),
    alternates: {
      canonical,
      ...(Object.keys(alternateLanguages).length
        ? { languages: alternateLanguages }
        : {}),
    },
    openGraph: {
      type: getMetadataOpenGraphType(seo?.openGraphType),
      title: seo?.openGraphTitle || title,
      description: seo?.openGraphDescription || description,
      url: canonical,
      siteName,
      ...(seo?.locale ? { locale: seo.locale } : {}),
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    twitter: {
      card: getTwitterCard(seo?.twitterCard),
      title: seo?.twitterTitle || title,
      description: seo?.twitterDescription || description,
      ...(twitterImage ? { images: [twitterImage] } : {}),
    },
  };
}
