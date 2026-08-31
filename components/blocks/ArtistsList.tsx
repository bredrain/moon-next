"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { ArtistData, ArtistsData, ArtistSortOrder } from "@/lib/wordpress";
import styles from "./ArtistsListBlock.module.scss";
import { Button } from "@/components/ui/Button/Button";

type ArtistsListProps = {
  initialArtists: ArtistsData;
  pageSize: number;
};

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

async function fetchArtists({
  letter,
  order,
  page,
  pageSize,
  search,
  signal,
}: {
  letter: string;
  order: ArtistSortOrder;
  page: number;
  pageSize: number;
  search: string;
  signal: AbortSignal;
}): Promise<ArtistsData> {
  const params = new URLSearchParams({
    first: String(pageSize),
    order,
    page: String(page),
  });

  if (letter) {
    params.set("letter", letter);
  }

  if (search.trim()) {
    params.set("search", search.trim());
  }

  const response = await fetch(`/api/artists?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error("Unable to load artists.");
  }

  return (await response.json()) as ArtistsData;
}

function ArtistCard({ artist }: { artist: ArtistData }) {
  return (
    <div className={styles.card}>
      <span className={styles.imageFrame}>
        {artist.image?.sourceUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt={artist.image.altText || artist.title}
            className={styles.image}
            src={artist.image.sourceUrl}
            title={artist.image.title || undefined}
          />
        ) : null}
      </span>

      <div className={styles.name}>
        <h5>{artist.title}</h5>
      </div>

      <div className={styles.excerpt}>
        <div className={styles.text}>{artist.excerpt}</div>
      </div>

      <Link
        className={styles.arrow}
        href={artist.uri}
        aria-label={`View ${artist.title}`}
      >
        <span className={styles.arrowPanel}></span>
      </Link>
    </div>
  );
}

export function ArtistsList({ initialArtists, pageSize }: ArtistsListProps) {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState<ArtistSortOrder>("DESC");
  const [letter, setLetter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pages, setPages] = useState<Record<number, ArtistsData>>({
    1: initialArtists,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentArtists = pages[currentPage];
  const totalPages = currentArtists?.pageInfo.totalPages ?? 1;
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

    fetchArtists({
      letter,
      order,
      page: currentPage,
      pageSize,
      search,
      signal: controller.signal,
    })
      .then((artists) => {
        setPages((existingPages) => ({
          ...existingPages,
          [artists.pageInfo.currentPage]: artists,
        }));
        setCurrentPage(artists.pageInfo.currentPage);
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
            : "Unable to load artists.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [currentPage, letter, order, pageSize, pages, search]);

  function resetResults(nextValues: {
    letter?: string;
    order?: ArtistSortOrder;
  }) {
    if (nextValues.letter !== undefined) {
      setLetter(nextValues.letter);
    }

    if (nextValues.order) {
      setOrder(nextValues.order);
    }

    setCurrentPage(1);
    setPages({});
    setIsLoading(true);
    setError(null);
  }

  function handleOrderChange(nextOrder: ArtistSortOrder) {
    if (nextOrder === order) {
      return;
    }

    resetResults({ order: nextOrder });
  }

  function handleLetterChange(nextLetter: string) {
    if (nextLetter === letter) {
      return;
    }

    resetResults({ letter: nextLetter });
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
    <>
      <div className={styles.controlsBand}>
        <div className={styles.controls}>
          <input
            className={styles.search}
            onChange={(event) => setSearchInput(event.target.value)}
            type="search"
            value={searchInput}
          />

          <div className={styles.sortLabel}>
            <select
              className={styles.sort}
              onChange={(event) =>
                handleOrderChange(event.target.value as ArtistSortOrder)
              }
              value={order}
            >
              <option value="DESC">Latest</option>
              <option value="ASC">Oldest</option>
            </select>
          </div>
        </div>
      </div>

      <div className={styles.inner}>
        <div className={styles.alphabetTools}>
          <div
            className={styles.alphabet}
            aria-label="Filter artists by letter"
          >
            {ALPHABET.map((character) => (
              <button
                aria-pressed={letter === character}
                className={styles.letter}
                key={character}
                onClick={() => handleLetterChange(character)}
                type="button"
              >
                {character}
              </button>
            ))}
          </div>

          <Button
            label="Clear"
            variant="secondary"
            className={styles.clearButton}
            disabled={!letter}
            onClick={() => handleLetterChange("")}
          />
        </div>

        {error ? <p className={styles.status}>{error}</p> : null}
        {isLoading ? <p className={styles.status}>Loading artists...</p> : null}

        {!isLoading && !error && currentArtists?.nodes.length === 0 ? (
          <p className={styles.status}>No artists found.</p>
        ) : null}

        {currentArtists?.nodes.length ? (
          <div className={styles.cards}>
            {currentArtists.nodes.map((artist) => (
              <ArtistCard artist={artist} key={artist.id} />
            ))}
          </div>
        ) : null}

        {pageNumbers.length > 1 ? (
          <nav className={styles.pagination} aria-label="Artist pagination">
            {currentArtists?.pageInfo.hasPreviousPage ? (
              <button
                className={styles.pageButton}
                disabled={isLoading}
                onClick={() => handlePageChange(currentPage - 1)}
                type="button"
                aria-label="Previous page"
              >
                &lt;
              </button>
            ) : null}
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

            {currentArtists?.pageInfo.hasNextPage ? (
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
    </>
  );
}
