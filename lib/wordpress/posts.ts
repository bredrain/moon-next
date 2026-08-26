import { wordpressGraphQL } from "./graphql";
import {
  GET_BLOG_POSTS,
  GET_LATEST_BLOG_POSTS,
  GET_WORKSHOP_EVENTS,
} from "./queries";
import type { BlogPostsData, WorkshopData } from "./pages";

export type BlogSortOrder = "ASC" | "DESC";

type BlogPostsResponse = {
  posts: BlogPostsData;
};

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

export type EventSortOrder = "ASC" | "DESC";

export type EventsPageInfo = {
  currentPage: number;
  hasNextPage: boolean;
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
      totalPages,
    },
  };
}
