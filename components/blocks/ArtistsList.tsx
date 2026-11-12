"use client";

import Link from "next/link";
import Image from "next/image";
import artistStyles from "@/app/artist/[slug]/ArtistSingle.module.scss";
import { useEffect, useId, useMemo, useState } from "react";
import type {
  ArtistData,
  ArtistsData,
  ArtistSortOrder,
  ArtistSingleData,
} from "@/lib/wordpress";
import styles from "./ArtistsListBlock.module.scss";
import { ArchiveFilters } from "@/components/ui/ArchiveFilters/ArchiveFilters";
import { Button } from "@/components/ui/Button/Button";
import { Pagination } from "@/components/ui/Pagination/Pagination";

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
            alt={artist.image.altText ?? ""}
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
      <ArchiveFilters
        onSearchChange={setSearchInput}
        onSortChange={handleOrderChange}
        searchValue={searchInput}
        sortValue={order}
      />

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

        <Pagination
          ariaLabel="Artist pagination"
          currentPage={currentPage}
          hasNextPage={currentArtists?.pageInfo.hasNextPage}
          hasPreviousPage={currentArtists?.pageInfo.hasPreviousPage}
          isLoading={isLoading}
          onPageChange={handlePageChange}
          pages={pageNumbers}
        />
      </div>
    </>
  );
}

// The existing Artist gallery uses this Artist client boundary for its controls.
export function ArtistGallery({ artist }: { artist: ArtistSingleData }) {
  const [index, setIndex] = useState(0);
  const id = useId();
  const images = artist.exampleOfWork;
  if (!images.length) return null;
  const go = (next: number) => setIndex((next + images.length) % images.length);
  return (
    <div
      className={artistStyles["ap-slider"]}
      role="region"
      aria-roledescription="carousel"
      aria-label="Submitted artwork"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          go(index + (event.key === "ArrowLeft" ? -1 : 1));
        }
      }}
    >
      <div id={id}>
        {images.map((image, position) => (
          <figure
            key={`${image.sourceUrl}-${position}`}
            className={artistStyles["ap-slide"]}
            hidden={position !== index}
            aria-label={`${position + 1} of ${images.length}`}
          >
            <div className={artistStyles["ap-slide__image"]}>
              <Image
                src={image.sourceUrl}
                alt={image.altText || image.caption || ""}
                fill
                sizes="(min-width: 768px) 45vw, 100vw"
              />
            </div>
            {image.caption ? (
              <figcaption className={artistStyles["ap-slide__caption"]}>
                {image.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
      {images.length > 1 ? (
        <>
          <div className={artistStyles["ap-slider__controls"]}>
            <span
              className={artistStyles["ap-slider__counter"]}
              aria-live="polite"
              aria-atomic="true"
            >
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(images.length).padStart(2, "0")}
            </span>
            <div className={artistStyles["ap-slider__arrows"]}>
              {([-1, 1] as const).map((direction) => (
                <button
                  key={direction}
                  className={artistStyles["ap-arrow"]}
                  type="button"
                  aria-label={
                    direction === -1 ? "Previous artwork" : "Next artwork"
                  }
                  aria-controls={id}
                  onClick={() => go(index + direction)}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d={
                        direction === -1
                          ? "M19 12H5M12 19L5 12L12 5"
                          : "M5 12H19M12 5L19 12L12 19"
                      }
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ))}
            </div>
          </div>
          <div className={artistStyles["ap-thumbs"]}>
            {images.map((image, position) => (
              <button
                type="button"
                key={`${image.sourceUrl}-${position}`}
                className={`${artistStyles["ap-thumb"]} ${index === position ? artistStyles["is-active"] : ""}`}
                aria-label={`View artwork ${position + 1}`}
                aria-pressed={index === position}
                aria-controls={id}
                onClick={() => go(position)}
              >
                <Image
                  src={image.thumbnailUrl || image.sourceUrl}
                  alt=""
                  width={150}
                  height={150}
                />
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

export function ArtistMissions({ artist }: { artist: ArtistSingleData }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  const missions = artist.missionsAndExhibitions;
  if (!missions.length) return null;
  return (
    <section
      className={artistStyles["artist-missions"]}
      aria-labelledby={`${id}-title`}
    >
      <div className={artistStyles.container}>
        <div className={artistStyles["artist-missions-top"]}>
          <h2
            id={`${id}-title`}
            className={artistStyles["artist-missions-title"]}
          >
            MISSIONS &amp; EXHIBITIONS
          </h2>
          <p className={artistStyles["artist-missions-text"]}>
            Illustrative participation data
          </p>
        </div>
        {missions.map((mission, index) => (
          <div
            key={`${mission.title}-${index}`}
            className={`${artistStyles["artist-missions-body-item"]} ${open === index ? artistStyles["is-open"] : ""}`}
          >
            <h3 className={artistStyles["artist-missions-heading"]}>
              <button
                type="button"
                className={artistStyles["artist-missions-body-item-top"]}
                aria-expanded={open === index}
                aria-controls={`${id}-${index}`}
                id={`${id}-trigger-${index}`}
                onClick={() => setOpen(open === index ? null : index)}
              >
                <span
                  className={artistStyles["artist-missions-body-item-title"]}
                  data-count={mission.list.length}
                >
                  {mission.title}
                </span>
                <span
                  className={artistStyles["artist-missions-body-item-open"]}
                >
                  <span>{open === index ? "Collapse" : "Expand"}</span>
                  <span
                    className={artistStyles.missionIcon}
                    aria-hidden="true"
                  />
                </span>
              </button>
            </h3>
            <div
              className={artistStyles["artist-missions-body-list"]}
              id={`${id}-${index}`}
              role="region"
              aria-labelledby={`${id}-trigger-${index}`}
              aria-hidden={open !== index}
              inert={open !== index}
            >
              <div>
                {mission.list.map((row, rowIndex) => (
                  <div
                    key={rowIndex}
                    className={artistStyles["artist-missions-body-content"]}
                  >
                    {row.year ? (
                      <p
                        className={
                          artistStyles["artist-missions-body-content-year"]
                        }
                      >
                        {row.year}
                      </p>
                    ) : null}
                    <div>
                      {row.listTitle ? <p>{row.listTitle}</p> : null}
                      {row.listSubtitle ? (
                        <p
                          className={
                            artistStyles["artist-missions-body-content-text"]
                          }
                        >
                          {row.listSubtitle}
                        </p>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
