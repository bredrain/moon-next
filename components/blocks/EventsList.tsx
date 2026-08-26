"use client";

import { useEffect, useMemo, useState } from "react";
import type { EventsData, EventSortOrder, WorkshopData } from "@/lib/wordpress";
import styles from "./EventsListBlock.module.scss";

type EventsListProps = {
  initialEvents: EventsData;
  pageSize: number;
};

async function fetchEvents({
  order,
  page,
  pageSize,
  search,
  signal,
}: {
  order: EventSortOrder;
  page: number;
  pageSize: number;
  search: string;
  signal: AbortSignal;
}): Promise<EventsData> {
  const params = new URLSearchParams({
    first: String(pageSize),
    order,
    page: String(page),
  });

  if (search.trim()) {
    params.set("search", search.trim());
  }

  const response = await fetch(`/api/events?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error("Unable to load events.");
  }

  return (await response.json()) as EventsData;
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

function formatDate(date: string | null): string | null {
  if (!date) {
    return null;
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsedDate);
}

function getEventYear(event: WorkshopData): string {
  const date = event.workshop?.date ?? event.date;

  if (!date) {
    return "";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return String(parsedDate.getFullYear());
}

function getEventImage(event: WorkshopData) {
  return (
    event.workshop?.featuredImage?.node ??
    event.workshop?.workshopImage?.node ??
    event.featuredImage?.node ??
    null
  );
}

function EventCard({ event }: { event: WorkshopData }) {
  const image = getEventImage(event);
  const eventUrl = event.uri ? normalizeWordpressUrl(event.uri) : "#";
  const eventDate = event.workshop?.date ?? event.date;
  const formattedDate = formatDate(eventDate);

  return (
    <a className={styles.card} href={eventUrl}>
      <span className={styles.imageFrame}>
        {image?.sourceUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt={image.altText || event.title || image.title || ""}
            className={styles.image}
            height={image.mediaDetails?.height ?? undefined}
            src={image.sourceUrl}
            width={image.mediaDetails?.width ?? undefined}
          />
        ) : null}
      </span>

      <span className={styles.dateColumn}>
        {formattedDate ? (
          <time className={styles.date} dateTime={eventDate || undefined}>
            {formattedDate}
          </time>
        ) : null}
      </span>

      <span className={styles.body}>
        {event.title ? (
          <span
            className={styles.title}
            dangerouslySetInnerHTML={{ __html: event.title }}
          />
        ) : null}

        {event.workshop?.aboutEvent ? (
          <span
            className={styles.excerpt}
            dangerouslySetInnerHTML={{ __html: event.workshop.aboutEvent }}
          />
        ) : null}
      </span>

      <span className={styles.arrowPanel}>
        <span aria-hidden="true" className={styles.arrow}>
          &rarr;
        </span>
      </span>
    </a>
  );
}

function EventGroups({ events }: { events: WorkshopData[] }) {
  const groups = useMemo(() => {
    return events.reduce<Array<{ year: string; events: WorkshopData[] }>>(
      (groupedEvents, event) => {
        const year = getEventYear(event);
        const currentGroup = groupedEvents[groupedEvents.length - 1];

        if (currentGroup?.year === year) {
          currentGroup.events.push(event);
          return groupedEvents;
        }

        groupedEvents.push({ year, events: [event] });
        return groupedEvents;
      },
      [],
    );
  }, [events]);

  return (
    <div className={styles.groups}>
      {groups.map((group) => (
        <section className={styles.group} key={group.year || "undated"}>
          {group.year ? <h2 className={styles.year}>{group.year}</h2> : null}

          <div className={styles.cards}>
            {group.events.map((event, index) => (
              <EventCard event={event} key={`${event.databaseId}-${index}`} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export function EventsList({ initialEvents, pageSize }: EventsListProps) {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState<EventSortOrder>("DESC");
  const [currentPage, setCurrentPage] = useState(1);
  const [pages, setPages] = useState<Record<number, EventsData>>({
    1: initialEvents,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentEvents = pages[currentPage];
  const totalPages = currentEvents?.pageInfo.totalPages ?? 1;
  const pageNumbers = useMemo(
    () => Array.from({ length: totalPages }, (_, index) => index + 1),
    [totalPages],
  );

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const nextSearch = searchInput.trim();

      if (nextSearch === search) {
        return;
      }

      setSearch(nextSearch);
      setCurrentPage(1);
      setPages({});
      setIsLoading(true);
      setError(null);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [search, searchInput]);

  useEffect(() => {
    if (pages[currentPage]) {
      return;
    }

    const controller = new AbortController();

    fetchEvents({
      order,
      page: currentPage,
      pageSize,
      search,
      signal: controller.signal,
    })
      .then((events) => {
        setPages((existingPages) => ({
          ...existingPages,
          [events.pageInfo.currentPage]: events,
        }));
        setCurrentPage(events.pageInfo.currentPage);
      })
      .catch((fetchError) => {
        if (
          fetchError instanceof DOMException &&
          fetchError.name === "AbortError"
        ) {
          return;
        }

        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Unable to load events.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [currentPage, order, pageSize, pages, search]);

  function resetResults(nextOrder: EventSortOrder) {
    setOrder(nextOrder);
    setCurrentPage(1);
    setPages({});
    setIsLoading(true);
    setError(null);
  }

  function handleOrderChange(nextOrder: EventSortOrder) {
    if (nextOrder === order) {
      return;
    }

    resetResults(nextOrder);
  }

  function handlePageChange(pageNumber: number) {
    if (
      pageNumber < 1 ||
      pageNumber > totalPages ||
      pageNumber === currentPage
    ) {
      return;
    }

    setError(null);
    setIsLoading(!pages[pageNumber]);
    setCurrentPage(pageNumber);
  }

  return (
    <section className={styles.eventsList}>
      <div className={styles.controlsBand}>
        <div className={styles.controls}>
          <label className={styles.searchLabel}>
            <span className={styles.visuallyHidden}>Search events</span>
            <input
              className={styles.search}
              onChange={(event) => setSearchInput(event.target.value)}
              type="search"
              value={searchInput}
            />
          </label>

          <label className={styles.sortLabel}>
            <span className={styles.visuallyHidden}>Sort events</span>
            <select
              className={styles.sort}
              onChange={(event) =>
                handleOrderChange(event.target.value as EventSortOrder)
              }
              value={order}
            >
              <option value="DESC">Latest</option>
              <option value="ASC">Oldest</option>
            </select>
          </label>
        </div>
      </div>

      <div className={styles.inner}>
        {error ? <p className={styles.status}>{error}</p> : null}
        {isLoading ? <p className={styles.status}>Loading events...</p> : null}

        {!isLoading && !error && currentEvents?.nodes.length === 0 ? (
          <p className={styles.status}>No events found.</p>
        ) : null}

        {currentEvents?.nodes.length ? (
          <EventGroups events={currentEvents.nodes} />
        ) : null}

        {pageNumbers.length > 1 ? (
          <nav className={styles.pagination} aria-label="Event pagination">
            {pageNumbers.map((pageNumber) => (
              <button
                aria-current={pageNumber === currentPage ? "page" : undefined}
                className={styles.pageButton}
                disabled={isLoading && pageNumber !== currentPage}
                key={pageNumber}
                onClick={() => handlePageChange(pageNumber)}
                type="button"
              >
                {pageNumber}
              </button>
            ))}

            {currentEvents?.pageInfo.hasNextPage ? (
              <button
                className={styles.pageButton}
                disabled={isLoading}
                onClick={() => handlePageChange(currentPage + 1)}
                type="button"
              >
                &gt;
              </button>
            ) : null}
          </nav>
        ) : null}
      </div>
    </section>
  );
}
