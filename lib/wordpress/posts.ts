import { wordpressGraphQL } from "./graphql";
import { getContactFormForShortcode } from "./forms";
import {
  GET_BLOG_POST_BY_URI,
  GET_BLOG_POSTS,
  GET_LATEST_BLOG_POSTS,
  GET_MEDIA_ITEM_BY_SOURCE_URL,
  GET_MOON_GALLERIES,
  GET_WORKSHOP_BY_URI,
  GET_WORKSHOP_EVENTS,
} from "./queries";
import { resolveContactForms } from "./pages";
import type {
  BlogPostDetailData,
  BlogPostsData,
  OpenCallImageData,
  OpenCallInlineImageData,
  OpenCallSingleData,
  WorkshopData,
  WorkshopExampleImageData,
  WorkshopSingleData,
} from "./pages";

export type BlogSortOrder = "ASC" | "DESC";
export type ArtistSortOrder = "ASC" | "DESC";

export type ArtistData = {
  id: string;
  title: string;
  uri: string;
  excerpt: string;
  image: {
    sourceUrl: string;
    altText: string;
    title: string;
  } | null;
};

export type GridGalleryItemData = {
  databaseId: number;
  artist: string | null;
  artistUrl: string | null;
  featuredImage: {
    sourceUrl: string | null;
    altText: string | null;
    title: string | null;
  } | null;
};

export type ArtistProfileData = {
  name: string | null;
  nationality: string | null;
  basedIn: string | null;
  website: string | null;
};

export type ArtistGalleryImageData = {
  thumbnailUrl?: string;
  sourceUrl: string;
  altText: string;
  width: number | null;
  height: number | null;
  caption: string | null;
};

export type ArtistImageData = {
  sourceUrl: string;
  altText: string;
  width: number | null;
  height: number | null;
};

export type ArtistSingleData = {
  title: string;
  uri: string;
  portrait: ArtistImageData | null;
  artistProfile: ArtistProfileData;
  artistBio: string | null;
  submissionTitle: string | null;
  submission: string | null;
  exampleOfWork: ArtistGalleryImageData[];
  missionsAndExhibitions: {
    title: string;
    list: {
      year: string | null;
      listTitle: string | null;
      listSubtitle: string | null;
    }[];
  }[];
  contact: { title: string | null; text: string | null };
};

export type ArtistsPageInfo = {
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  totalPages: number;
};

export type ArtistsData = {
  nodes: ArtistData[];
  pageInfo: ArtistsPageInfo;
};

type BlogPostsResponse = {
  posts: BlogPostsData;
};

type BlogPostByUriResponse = {
  nodeByUri: BlogPostDetailData | { __typename: string } | null;
};

type MediaItemBySourceUrlResponse = {
  mediaItem: {
    sourceUrl: string | null;
    altText: string | null;
    mediaDetails: {
      width: number | null;
      height: number | null;
    } | null;
  } | null;
};

type MoonGalleryPostData = {
  databaseId: number;
  submission: {
    artist: string | null;
    artistUrl: string | null;
    featuredImage: {
      node: {
        sourceUrl: string | null;
        altText: string | null;
        title: string | null;
      };
    } | null;
  } | null;
};

type MoonGalleriesResponse = {
  readingSettings: {
    postsPerPage: number;
  };
  moonGalleries: {
    nodes: MoonGalleryPostData[];
    pageInfo: {
      endCursor: string | null;
      hasNextPage: boolean;
    };
  };
};

const WORDPRESS_ORIGIN =
  process.env.WORDPRESS_URL || "https://iota.lizaland.de";
const WORDPRESS_HOSTNAME =
  process.env.WORDPRESS_HOSTNAME || "iota.lizaland.de";
const ARTIST_PAGE_SIZE = 10;
const MOON_GALLERY_PAGE_SIZE = 100;

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_match, codePoint: string) =>
      String.fromCodePoint(Number(codePoint)),
    )
    .replace(/&#x([0-9a-f]+);/gi, (_match, codePoint: string) =>
      String.fromCodePoint(Number.parseInt(codePoint, 16)),
    )
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#8211;/g, "-")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&nbsp;/g, " ");
}

function stripTags(value: string): string {
  return decodeHtmlEntities(value.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeWordpressUrl(url: string): string {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname === WORDPRESS_HOSTNAME) {
      return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
    }
  } catch {
    return url;
  }

  return url;
}

function getAttribute(markup: string, attribute: string): string | null {
  const match = markup.match(new RegExp(`${attribute}=["']([^"']*)["']`, "i"));

  return match ? decodeHtmlEntities(match[1]) : null;
}

function getClassBlock(markup: string, className: string): string | null {
  return (
    markup.match(
      new RegExp(
        `<[^>]+class\\s*=\\s*["'][^"']*\\b${className}\\b[^"']*["'][^>]*>[\\s\\S]*?<\\/[^>]+>`,
        "i",
      ),
    )?.[0] ?? null
  );
}

function getInnerByClass(markup: string, className: string): string | null {
  const block = getClassBlock(markup, className);

  return block?.replace(/^<[^>]+>/, "").replace(/<\/[^>]+>$/, "") ?? null;
}

function getRichTextFromSpan(markup: string, className: string): string | null {
  const value = markup
    .match(
      new RegExp(
        `<[^>]+class\\s*=\\s*["'][^"']*\\b${className}\\b[^"']*["'][^>]*>\\s*<span>([\\s\\S]*?)<\\/span>`,
        "i",
      ),
    )?.[1]
    ?.trim();

  return value || null;
}

function getMetaContent(markup: string, property: string): string | null {
  const metaTag = markup.match(
    new RegExp(`<meta[^>]+property=["']${property}["'][^>]*>`, "i"),
  )?.[0];

  return metaTag ? getAttribute(metaTag, "content") : null;
}

function getArtistProfileValue(markup: string, label: string): string | null {
  const match = markup.match(
    new RegExp(
      `<p\\s+class\\s*=\\s*["']name["']>${label}:<\\/p>[\\s\\S]*?<p\\s+class\\s*=\\s*["']name["']>([\\s\\S]*?)<\\/p>`,
      "i",
    ),
  );

  return match ? stripTags(match[1]) || null : null;
}

// Artist posts and the photo-gallery field are not exposed by WPGraphQL.
// Keep using the existing public template adapter; balance nested tags to preserve rich text.
function getArtistElements(
  markup: string,
  className: string,
): { tag: string; html: string }[] {
  const matches: { tag: string; html: string }[] = [];
  const stack: {
    name: string;
    start: number;
    tag: string;
    selected: boolean;
  }[] = [];
  for (const match of markup.matchAll(
    /<!--[\s\S]*?-->|<\/?([a-z][\w:-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi,
  )) {
    const tag = match[0];
    if (!match[1]) continue;
    const name = match[1].toLowerCase();
    if (tag.startsWith("</")) {
      const index = stack.findLastIndex((entry) => entry.name === name);
      if (index < 0) continue;
      const entry = stack[index];
      stack.length = index;
      if (entry.selected)
        matches.push({
          tag: entry.tag,
          html: markup.slice(entry.start, match.index),
        });
    } else if (
      !/^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/.test(
        name,
      ) &&
      !tag.endsWith("/>")
    ) {
      stack.push({
        name,
        tag,
        start: match.index + tag.length,
        selected: (getAttribute(tag, "class") ?? "")
          .split(/\s+/)
          .includes(className),
      });
    }
  }
  return matches;
}

function getArtistHtml(markup: string, className: string): string | null {
  return getArtistElements(markup, className)[0]?.html.trim() || null;
}

function parseUpdatedArtistSingle(
  markup: string,
  uri: string,
): ArtistSingleData | null {
  const profile = getArtistHtml(markup, "ap-profile");
  if (!profile) return null;
  const value = (html: string, name: string) =>
    stripTags(getArtistHtml(html, name) ?? "") || null;
  const name = value(profile, "ap-name");
  const title =
    getMetaContent(markup, "og:title")
      ?.replace(/\s+-\s+www\.moongallery\.eu$/i, "")
      .trim() || name;
  if (!title) return null;
  const labels = getArtistElements(profile, "ap-meta__label");
  const values = getArtistElements(profile, "ap-meta__value");
  const meta = new Map(
    labels.map((label, index) => [
      stripTags(label.html),
      stripTags(values[index]?.html ?? "") || null,
    ]),
  );
  const site = getArtistElements(profile, "ap-site")[0];
  const portraitTag =
    getArtistHtml(profile, "ap-portrait")?.match(/<img\b[^>]*>/i)?.[0] ?? "";
  const portraitSource = getAttribute(portraitTag, "src");
  const thumbs = getArtistElements(markup, "ap-thumb").map((thumb) =>
    getAttribute(thumb.html.match(/<img\b[^>]*>/i)?.[0] ?? "", "src"),
  );
  const contact = getArtistHtml(markup, "artist-section--halfdarkmode") ?? "";
  const note = getArtistHtml(contact, "note") ?? "";
  const heading = note.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
  return {
    title,
    uri,
    portrait: portraitSource
      ? {
          sourceUrl: portraitSource,
          altText: getAttribute(portraitTag, "alt") ?? name ?? "",
          width: null,
          height: null,
        }
      : null,
    artistProfile: {
      name,
      nationality: meta.get("Nationality") ?? null,
      basedIn: meta.get("Based in") ?? null,
      website: site ? getAttribute(site.tag, "href") : null,
    },
    artistBio: getArtistHtml(profile, "ap-bio"),
    submissionTitle: value(markup, "ap-title"),
    submission: getArtistHtml(markup, "ap-text"),
    exampleOfWork: getArtistElements(markup, "ap-slide").flatMap(
      (slide, index) => {
        const tag = slide.html.match(/<img\b[^>]*>/i)?.[0] ?? "";
        const sourceUrl = getAttribute(tag, "src");
        return sourceUrl
          ? [
              {
                sourceUrl,
                thumbnailUrl: thumbs[index] || sourceUrl,
                altText: getAttribute(tag, "alt") ?? "",
                width: null,
                height: null,
                caption: value(slide.html, "ap-slide__caption"),
              },
            ]
          : [];
      },
    ),
    missionsAndExhibitions: getArtistElements(
      markup,
      "artist-missions-body-item",
    ).flatMap((mission) => {
      const title = value(mission.html, "artist-missions-body-item-title");
      const list = getArtistElements(
        mission.html,
        "artist-missions-body-content",
      ).map((row) => ({
        year: value(row.html, "artist-missions-body-content-year"),
        listTitle: value(row.html, "artist-missions-body-content-title"),
        listSubtitle:
          stripTags(
            getArtistElements(
              row.html,
              "artist-missions-body-content-text",
            ).find((entry) => /^<p\b/i.test(entry.tag))?.html ?? "",
          ) || null,
      }));
      return title && list.length ? [{ title, list }] : [];
    }),
    contact: {
      title: heading ? stripTags(heading[1]) || null : null,
      text: heading
        ? note.slice((heading.index ?? 0) + heading[0].length).trim() || null
        : note.trim() || null,
    },
  };
}

function parseArtistSingle(
  markup: string,
  uri: string,
): ArtistSingleData | null {
  if (markup.includes("ap-profile"))
    return parseUpdatedArtistSingle(markup, uri);
  if (!markup.includes("artist_wraper")) {
    return null;
  }

  const title =
    getMetaContent(markup, "og:title")
      ?.replace(/\s+-\s+www\.moongallery\.eu$/i, "")
      .trim() || getArtistProfileValue(markup, "NAME");

  if (!title) {
    return null;
  }

  const portraitTag =
    markup.match(
      /<div\s+class\s*=\s*["'][^"']*\bportrait\b[^"']*["'][\s\S]*?(<img\s+[^>]*>)/i,
    )?.[1] ?? "";
  const portraitSource = getAttribute(portraitTag, "src");

  const statementMatches = Array.from(
    markup.matchAll(
      /<div\s+class\s*=\s*["']col-12 statement["']>\s*<p\s+class\s*=\s*["']submission["']>([\s\S]*?)<\/p>\s*([\s\S]*?)<\/div>/gi,
    ),
  );
  let artistBio: string | null = null;
  let submissionTitle: string | null = null;
  let submission: string | null = null;

  for (const statementMatch of statementMatches) {
    const heading = stripTags(statementMatch[1]);
    const body = statementMatch[2].trim();

    if (heading.toUpperCase().startsWith("ABOUT ARTIST")) {
      artistBio = body || null;
    }

    if (heading.toUpperCase().startsWith("SUBMISSION")) {
      submissionTitle = heading.replace(/^SUBMISSION:\s*/i, "").trim() || null;
      submission = body || null;
    }
  }

  const exampleOfWork = Array.from(
    markup.matchAll(
      /<div\s+class\s*=\s*["']col-12 example_images["']>\s*<p\s+class=["']img_caption["']>([\s\S]*?)<\/p>\s*(<img\s+[^>]*>)/gi,
    ),
    (match): ArtistGalleryImageData | null => {
      const sourceUrl = getAttribute(match[2], "src");

      return sourceUrl
        ? {
            sourceUrl,
            altText: getAttribute(match[2], "alt") ?? "",
            width: null,
            height: null,
            caption: stripTags(match[1]) || null,
          }
        : null;
    },
  ).filter((image): image is ArtistGalleryImageData => image !== null);

  const website = getArtistProfileValue(markup, "WEBSITE");

  return {
    title,
    uri,
    portrait: portraitSource
      ? {
          sourceUrl: portraitSource,
          altText: getAttribute(portraitTag, "alt") ?? "",
          width: null,
          height: null,
        }
      : null,
    artistProfile: {
      name: getArtistProfileValue(markup, "NAME"),
      nationality: getArtistProfileValue(markup, "NATIONALITY"),
      basedIn: getArtistProfileValue(markup, "BASED IN"),
      website,
    },
    artistBio,
    submissionTitle,
    submission,
    exampleOfWork,
    missionsAndExhibitions: [],
    contact: { title: null, text: null },
  };
}

async function getImageBySourceUrl(
  sourceUrl: string,
  fallbackAltText: string,
): Promise<ArtistImageData> {
  const data = await wordpressGraphQL<MediaItemBySourceUrlResponse>(
    GET_MEDIA_ITEM_BY_SOURCE_URL,
    {
      sourceUrl,
    },
    {
      next: {
        revalidate: 60,
      },
    },
  );
  const mediaItem = data.mediaItem;

  return {
    sourceUrl: mediaItem?.sourceUrl ?? sourceUrl,
    altText: mediaItem?.altText ?? fallbackAltText,
    width: mediaItem?.mediaDetails?.width ?? null,
    height: mediaItem?.mediaDetails?.height ?? null,
  };
}

async function withArtistImageDimensions(
  artist: ArtistSingleData,
): Promise<ArtistSingleData> {
  const [portrait, exampleOfWork] = await Promise.all([
    artist.portrait
      ? getImageBySourceUrl(artist.portrait.sourceUrl, artist.portrait.altText)
      : Promise.resolve(null),
    Promise.all(
      artist.exampleOfWork.map(async (image) => {
        const mediaImage = await getImageBySourceUrl(
          image.sourceUrl,
          image.altText,
        );

        return {
          ...image,
          sourceUrl: mediaImage.sourceUrl,
          altText: mediaImage.altText,
          width: mediaImage.width,
          height: mediaImage.height,
          caption: image.caption,
        };
      }),
    ),
  ]);

  return {
    ...artist,
    portrait,
    exampleOfWork,
  };
}

function parseWorkshopExampleImageSources(
  markup: string,
): { sourceUrl: string; altText: string }[] {
  return Array.from(
    markup.matchAll(
      /<div\s+class\s*=\s*["'][^"']*\bexample_images\b[^"']*["'][\s\S]*?(<img\s+[^>]*>)/gi,
    ),
    ([, imageTag]) => ({
      sourceUrl: getAttribute(imageTag, "src") ?? "",
      altText: getAttribute(imageTag, "alt") ?? "",
    }),
  ).filter((image) => Boolean(image.sourceUrl));
}

async function getWorkshopExampleImages(
  uri: string,
): Promise<WorkshopExampleImageData[]> {
  const response = await fetch(`${WORDPRESS_ORIGIN}${uri}`, {
    next: {
      revalidate: 60,
    },
  });

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new Error(`Workshop request failed with status ${response.status}`);
  }

  const images = parseWorkshopExampleImageSources(await response.text());

  return Promise.all(
    images.map(async ({ altText, sourceUrl }) => {
      const image = await getImageBySourceUrl(sourceUrl, altText);

      return {
        sourceUrl: image.sourceUrl,
        altText: image.altText,
        width: image.width,
        height: image.height,
      };
    }),
  );
}

function getOpenCallTemplate(markup: string): string | null {
  const start = markup.indexOf("event_wraper");

  if (start < 0) {
    return null;
  }

  const wrapperStart = markup.lastIndexOf("<div", start);
  const footerStart = markup.indexOf("<footer", start);

  return markup.slice(wrapperStart >= 0 ? wrapperStart : start, footerStart);
}

function getOpenCallContactForm(markup: string): string | null {
  const marker = '<div style="margin-top:50px;">';
  const start = markup.indexOf(marker);

  if (start < 0) {
    return null;
  }

  const contentStart = start + marker.length;
  const end = markup.indexOf("</div>", contentStart);
  const value = end >= 0 ? markup.slice(contentStart, end).trim() : "";

  return value || null;
}

function parseInlineImageTags(
  markup: string | null,
): OpenCallInlineImageData[] {
  if (!markup) {
    return [];
  }

  return Array.from(markup.matchAll(/<img\s+[^>]*>/gi), (match) => {
    const originalTag = match[0];
    const sourceUrl = getAttribute(originalTag, "src");

    if (!sourceUrl) {
      return null;
    }

    const width = Number(getAttribute(originalTag, "width"));
    const height = Number(getAttribute(originalTag, "height"));

    return {
      originalTag,
      sourceUrl,
      altText: getAttribute(originalTag, "alt") ?? "",
      width: Number.isFinite(width) && width > 0 ? width : null,
      height: Number.isFinite(height) && height > 0 ? height : null,
    };
  }).filter((image): image is OpenCallInlineImageData => image !== null);
}

function parseOpenCallSingle(
  markup: string,
  uri: string,
  slug: string,
): Omit<OpenCallSingleData, "contactFormImages"> | null {
  const template = getOpenCallTemplate(markup);

  if (!template) {
    return null;
  }

  const title = stripTags(getInnerByClass(template, "title") ?? "");
  const featuredImageTag =
    getClassBlock(template, "e_portrait")?.match(/<img\s+[^>]*>/i)?.[0] ?? "";
  const featuredImageSource = getAttribute(featuredImageTag, "src");
  const dateBlock = getClassBlock(template, "date") ?? "";
  const timeFrame =
    stripTags(dateBlock.match(/<span>([\s\S]*?)<\/span>/i)?.[1] ?? "") || null;
  const rsvpBlock = getClassBlock(template, "rsvp") ?? "";
  const facebookUrl = getAttribute(rsvpBlock, "href");
  const callGuideline = getRichTextFromSpan(template, "statement");
  const downloadLink =
    template.match(
      /<a[^>]+href=["']([^"']*)["'][^>]*>\s*DOWNLOAD FORM HERE\s*<\/a>/i,
    )?.[1] ?? null;
  const contactForm = getOpenCallContactForm(template);

  if (!title) {
    return null;
  }

  return {
    title,
    uri,
    slug,
    featuredImage: featuredImageSource
      ? {
          sourceUrl: featuredImageSource,
          altText: getAttribute(featuredImageTag, "alt") ?? "",
          width: null,
          height: null,
        }
      : null,
    timeFrame,
    facebookUrl: facebookUrl ? decodeHtmlEntities(facebookUrl) : null,
    callGuideline,
    downloadLink: downloadLink ? decodeHtmlEntities(downloadLink) : null,
    contactForm,
  };
}

async function getOpenCallImageBySourceUrl(
  image: OpenCallImageData,
): Promise<OpenCallImageData> {
  const mediaImage = await getImageBySourceUrl(image.sourceUrl, image.altText);

  return {
    sourceUrl: mediaImage.sourceUrl,
    altText: mediaImage.altText,
    width: mediaImage.width ?? image.width,
    height: mediaImage.height ?? image.height,
  };
}

async function withOpenCallImages(
  openCall: Omit<OpenCallSingleData, "contactFormImages">,
): Promise<OpenCallSingleData> {
  const contactFormImages = parseInlineImageTags(openCall.contactForm);
  const [featuredImage, enrichedContactFormImages] = await Promise.all([
    openCall.featuredImage
      ? getOpenCallImageBySourceUrl(openCall.featuredImage)
      : Promise.resolve(null),
    Promise.all(
      contactFormImages.map(async (image) => ({
        ...image,
        ...(await getOpenCallImageBySourceUrl(image)),
      })),
    ),
  ]);

  return {
    ...openCall,
    featuredImage,
    contactFormImages: enrichedContactFormImages,
  };
}

function parseArtistCards(markup: string): ArtistData[] {
  const cards = markup.match(
    /<div class="artist-block">[\s\S]*?<\/a>\s*<\/div>/g,
  );

  if (!cards) {
    return [];
  }

  return cards.flatMap((card) => {
    const title = stripTags(card.match(/<h5>([\s\S]*?)<\/h5>/i)?.[1] ?? "");
    const excerpt = stripTags(
      card.match(/<div class="text">([\s\S]*?)<\/div>/i)?.[1] ?? "",
    );
    const href = getAttribute(card.match(/<a\s+[^>]*>/i)?.[0] ?? "", "href");
    const imageTag = card.match(/<img\s+[^>]*>/i)?.[0] ?? "";
    const sourceUrl = getAttribute(imageTag, "src");

    if (!title || !href) {
      return [];
    }

    return [
      {
        id: normalizeWordpressUrl(href),
        title,
        uri: normalizeWordpressUrl(href),
        excerpt,
        image: sourceUrl
          ? {
              sourceUrl,
              altText: getAttribute(imageTag, "alt") ?? title,
              title: getAttribute(imageTag, "title") ?? title,
            }
          : null,
      },
    ];
  });
}

function parseArtistPageInfo(
  markup: string,
  currentPage: number,
): ArtistsPageInfo {
  const pages = Array.from(markup.matchAll(/data-page="(\d+)"/g), (match) =>
    Number(match[1]),
  ).filter((page) => Number.isFinite(page));
  const totalPages = Math.max(currentPage, ...pages, 1);

  return {
    currentPage,
    hasPreviousPage: currentPage > 1,
    hasNextPage: currentPage < totalPages,
    totalPages,
  };
}

export async function getBlogPosts({
  after,
  first,
  order,
  search,
}: {
  after?: string | null;
  first: number;
  order: BlogSortOrder;
  search?: string | null;
}): Promise<BlogPostsData> {
  const data = await wordpressGraphQL<BlogPostsResponse>(
    GET_BLOG_POSTS,
    {
      after: after || null,
      first,
      order,
      search: search?.trim() || null,
    },
    {
      next: {
        revalidate: 60,
      },
    },
  );

  
  return data.posts;
}

export async function getLatestBlogPosts(
  first: number,
): Promise<BlogPostsData> {
  const data = await wordpressGraphQL<BlogPostsResponse>(
    GET_LATEST_BLOG_POSTS,
    {
      first,
    },
    {
      next: {
        revalidate: 60,
      },
    },
  );

  return data.posts;
}

export async function getBlogPostByUri(
  uri: string,
): Promise<BlogPostDetailData | null> {
  const data = await wordpressGraphQL<BlogPostByUriResponse>(
    GET_BLOG_POST_BY_URI,
    {
      uri,
    },
    {
      next: {
        revalidate: 60,
      },
    },
  );

  if (data.nodeByUri?.__typename !== "Post" || !("id" in data.nodeByUri)) {
    return null;
  }

  return data.nodeByUri;
}

export async function getArtists({
  first,
  letter,
  order,
  page,
  search,
}: {
  first: number;
  letter?: string | null;
  order: ArtistSortOrder;
  page: number;
  search?: string | null;
}): Promise<ArtistsData> {
  const currentPage = Math.max(1, Math.floor(page));
  const pageSize = Math.min(Math.max(1, first), ARTIST_PAGE_SIZE);
  const formData = new URLSearchParams({
    action: "filter_artists",
    paged: String(currentPage),
    sort: order === "ASC" ? "oldest" : "latest",
  });

  if (letter?.trim()) {
    formData.set("letter", letter.trim().slice(0, 1).toUpperCase());
  }

  if (search?.trim()) {
    formData.set("search", search.trim());
  }

  const response = await fetch(`${WORDPRESS_ORIGIN}/wp-admin/admin-ajax.php`, {
    method: "POST",
    body: formData,
    next: {
      revalidate: 60,
    },
  });

  if (!response.ok) {
    throw new Error(`Artist request failed with status ${response.status}`);
  }

  const markup = await response.text();

  return {
    nodes: parseArtistCards(markup).slice(0, pageSize),
    pageInfo: parseArtistPageInfo(markup, currentPage),
  };
}

export async function getGridGalleryItems(): Promise<GridGalleryItemData[]> {
  const items: GridGalleryItemData[] = [];
  let after: string | null = null;
  let postsPerPage: number | null = null;
  let hasNextPage = true;

  while (
    hasNextPage &&
    (postsPerPage === null ||
      postsPerPage === -1 ||
      items.length < postsPerPage)
  ) {
    const data: MoonGalleriesResponse =
      await wordpressGraphQL<MoonGalleriesResponse>(
      GET_MOON_GALLERIES,
      {
        after,
        first: MOON_GALLERY_PAGE_SIZE,
      },
    );

    const limit: number =
      postsPerPage ?? data.readingSettings.postsPerPage;

    if (
      !Number.isInteger(limit) ||
      (limit < 1 && limit !== -1)
    ) {
      throw new Error(
        `Invalid WordPress posts-per-page setting: ${limit}`,
      );
    }

    postsPerPage = limit;

    items.push(
      ...data.moonGalleries.nodes.map(({ databaseId, submission }) => ({
        databaseId,
        artist: submission?.artist ?? null,
        artistUrl: submission?.artistUrl ?? null,
        featuredImage: submission?.featuredImage?.node ?? null,
      })),
    );

    hasNextPage = data.moonGalleries.pageInfo.hasNextPage;

    if (limit !== -1 && items.length >= limit) {
      break;
    }

    if (hasNextPage) {
      const endCursor: string | null =
        data.moonGalleries.pageInfo.endCursor;

      if (!endCursor) {
        throw new Error(
          "WPGraphQL returned another moon gallery page without an end cursor.",
        );
      }

      after = endCursor;
    }
  }

  return postsPerPage === -1 ? items : items.slice(0, postsPerPage ?? 0);
}

export async function getArtistBySlug(
  slug: string,
): Promise<ArtistSingleData | null> {
  const normalizedSlug = slug.replace(/^\/+|\/+$/g, "");

  if (!normalizedSlug || !/^[a-z0-9_-]+$/i.test(normalizedSlug)) {
    return null;
  }

  const uri = `/artist/${normalizedSlug}/`;
  const response = await fetch(`${WORDPRESS_ORIGIN}${uri}`, {
    next: {
      revalidate: 60,
    },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Artist request failed with status ${response.status}`);
  }

  const artist = parseArtistSingle(await response.text(), uri);

  return artist ? withArtistImageDimensions(artist) : null;
}

export async function getOpenCallBySlug(
  slug: string,
): Promise<OpenCallSingleData | null> {
  const normalizedSlug = slug.replace(/^\/+|\/+$/g, "");

  if (!normalizedSlug || !/^[a-z0-9_-]+$/i.test(normalizedSlug)) {
    return null;
  }

  const uri = `/open_call/${normalizedSlug}/`;
  const response = await fetch(`${WORDPRESS_ORIGIN}${uri}`, {
    next: {
      revalidate: 60,
    },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Open Call request failed with status ${response.status}`);
  }

  const openCall = parseOpenCallSingle(
    await response.text(),
    uri,
    normalizedSlug,
  );

  if (!openCall) {
    return null;
  }

  const [openCallWithImages, cf7Form] = await Promise.all([
    withOpenCallImages(openCall),
    getContactFormForShortcode(openCall.contactForm),
  ]);

  return {
    ...openCallWithImages,
    ...(cf7Form ? { cf7Form } : {}),
  };
}

export type EventSortOrder = "ASC" | "DESC";

export type EventsPageInfo = {
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  totalPages: number;
};

export type EventsData = {
  nodes: WorkshopData[];
  pageInfo: EventsPageInfo;
};

type WorkshopEventsResponse = {
  workshop: {
    nodes: WorkshopData[];
    pageInfo: {
      endCursor: string | null;
      hasNextPage: boolean;
    };
  };
};

type WorkshopSingleGraphQLData = Omit<
  WorkshopSingleData,
  "exampleImages" | "wordpressTimezone"
>;

type WorkshopByUriResponse = {
  nodeByUri: WorkshopSingleGraphQLData | { __typename: string } | null;
  generalSettings: {
    timezone: string | null;
  };
};

const WORKSHOP_FETCH_SIZE = 100;

function getEventTime(event: WorkshopData): number {
  const date = event.workshop?.date ?? event.date;

  if (!date) {
    return 0;
  }

  const time = new Date(date).getTime();

  return Number.isNaN(time) ? 0 : time;
}

function stripHtml(value: string | null | undefined): string {
  return (
    value
      ?.replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim() ?? ""
  );
}

function eventMatchesSearch(event: WorkshopData, search: string): boolean {
  const normalizedSearch = search.trim().toLowerCase();

  if (!normalizedSearch) {
    return true;
  }

  const haystack = [
    event.title,
    event.content,
    event.workshop?.aboutEvent,
    event.workshop?.location,
    event.workshop?.time,
  ]
    .map(stripHtml)
    .join(" ")
    .toLowerCase();

  return haystack.includes(normalizedSearch);
}

async function getAllWorkshopEvents(): Promise<WorkshopData[]> {
  const events: WorkshopData[] = [];
  let after: string | null = null;

  do {
    const data: WorkshopEventsResponse =
      await wordpressGraphQL<WorkshopEventsResponse>(
        GET_WORKSHOP_EVENTS,
        {
          after,
          first: WORKSHOP_FETCH_SIZE,
        },
        {
          next: {
            revalidate: 60,
          },
        },
      );

    events.push(...data.workshop.nodes);
    after = data.workshop.pageInfo.hasNextPage
      ? data.workshop.pageInfo.endCursor
      : null;
  } while (after);

  return events;
}

export async function getEvents({
  first,
  order,
  page,
  search,
}: {
  first: number;
  order: EventSortOrder;
  page: number;
  search?: string | null;
}): Promise<EventsData> {
  const currentPage = Math.max(1, page);
  const pageSize = Math.max(1, first);
  const filteredEvents = (await getAllWorkshopEvents())
    .filter((event) => eventMatchesSearch(event, search ?? ""))
    .sort((a, b) => {
      const result = getEventTime(b) - getEventTime(a);

      return order === "DESC" ? result : -result;
    });

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / pageSize));
  const pageIndex = Math.min(currentPage, totalPages) - 1;

  return {
    nodes: filteredEvents.slice(
      pageIndex * pageSize,
      pageIndex * pageSize + pageSize,
    ),
    pageInfo: {
      currentPage: pageIndex + 1,
      hasNextPage: pageIndex + 1 < totalPages,
      hasPreviousPage: pageIndex > 0,
      totalPages,
    },
  };
}

export async function getWorkshopBySlug(
  slug: string,
): Promise<WorkshopSingleData | null> {
  const normalizedSlug = slug.replace(/^\/+|\/+$/g, "");

  if (!normalizedSlug || !/^[a-z0-9_-]+$/i.test(normalizedSlug)) {
    return null;
  }

  const uri = `/workshop/${normalizedSlug}/`;
  const data = await wordpressGraphQL<WorkshopByUriResponse>(
    GET_WORKSHOP_BY_URI,
    {
      uri,
    },
    {
      next: {
        revalidate: 60,
      },
    },
  );

  if (
    data.nodeByUri?.__typename !== "WorkshopItem" ||
    !("id" in data.nodeByUri)
  ) {
    return null;
  }

  const exampleImages = await getWorkshopExampleImages(uri);
  const layoutBlocks = data.nodeByUri.layoutBlocks?.layoutBlocks;

  return {
    ...data.nodeByUri,
    layoutBlocks:
      data.nodeByUri.layoutBlocks && layoutBlocks
        ? {
            ...data.nodeByUri.layoutBlocks,
            layoutBlocks: await resolveContactForms(layoutBlocks),
          }
        : data.nodeByUri.layoutBlocks,
    exampleImages,
    wordpressTimezone: data.generalSettings.timezone,
  };
}
