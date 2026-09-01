import { wordpressGraphQL } from "./graphql";
import {
  GET_BLOG_POST_BY_URI,
  GET_BLOG_POSTS,
  GET_LATEST_BLOG_POSTS,
  GET_WORKSHOP_EVENTS,
} from "./queries";
import type { BlogPostDetailData, BlogPostsData, WorkshopData } from "./pages";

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

const WORDPRESS_ORIGIN = "https://iota.lizaland.de";
const ARTIST_PAGE_SIZE = 10;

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

    if (parsedUrl.hostname === "iota.lizaland.de") {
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
