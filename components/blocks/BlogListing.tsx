"use client";

import { useEffect, useMemo, useState } from "react";
import type { BlogPostsData } from "@/lib/wordpress";
import { BlogPostsGrid } from "./BlogPostCards";
import styles from "./BlogBlock.module.scss";

type BlogListingProps = {
  initialPosts: BlogPostsData;
  pageSize: number;
};

type SortValue = "DESC" | "ASC";

async function fetchPosts({
  after,
  order,
  pageSize,
  search,
  signal,
}: {
  after: string | null;
  order: SortValue;
  pageSize: number;
  search: string;
  signal: AbortSignal;
}): Promise<BlogPostsData> {
  const params = new URLSearchParams({
    first: String(pageSize),
    order,
  });

  if (after) {
    params.set("after", after);
  }

  if (search.trim()) {
    params.set("search", search.trim());
  }

  const response = await fetch(`/api/blog-posts?${params.toString()}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error("Unable to load blog posts.");
  }

  return (await response.json()) as BlogPostsData;
}

export function BlogListing({ initialPosts, pageSize }: BlogListingProps) {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState<SortValue>("DESC");
  const [currentPage, setCurrentPage] = useState(1);
  const [pages, setPages] = useState<Record<number, BlogPostsData>>({
    1: initialPosts,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentPosts = pages[currentPage];
  const hasNextPage = Boolean(currentPosts?.pageInfo.hasNextPage);
  const pageNumbers = useMemo(() => {
    const knownPages = Object.keys(pages)
      .map(Number)
      .sort((a, b) => a - b);

    if (hasNextPage && !knownPages.includes(currentPage + 1)) {
      return [...knownPages, currentPage + 1];
    }

    return knownPages;
  }, [currentPage, hasNextPage, pages]);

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

    const previousPage = currentPage > 1 ? pages[currentPage - 1] : null;

    if (currentPage > 1 && !previousPage) {
      return;
    }

    const controller = new AbortController();
    const after =
      currentPage > 1 ? (previousPage?.pageInfo.endCursor ?? null) : null;

    fetchPosts({
      after,
      order,
      pageSize,
      search,
      signal: controller.signal,
    })
      .then((posts) => {
        setPages((existingPages) => ({
          ...existingPages,
          [currentPage]: posts,
        }));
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
            : "Unable to load blog posts.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [currentPage, order, pageSize, pages, search]);

  function handleOrderChange(nextOrder: SortValue) {
    if (nextOrder === order) {
      return;
    }

    setOrder(nextOrder);
    setCurrentPage(1);
    setPages({});
    setIsLoading(true);
    setError(null);
  }

  function handlePageChange(pageNumber: number) {
    setError(null);
    setIsLoading(!pages[pageNumber]);
    setCurrentPage(pageNumber);
  }

  return (
    <section className={styles.blogPage}>
      <div className={styles.controlsBand}>
        <div className={styles.controls}>
          <label className={styles.searchLabel}>
            <span className={styles.visuallyHidden}>Search posts</span>
            <input
              className={styles.search}
              onChange={(event) => setSearchInput(event.target.value)}
              type="search"
              value={searchInput}
            />
          </label>

          <label className={styles.sortLabel}>
            <span className={styles.visuallyHidden}>Sort posts</span>
            <select
              className={styles.sort}
              onChange={(event) =>
                handleOrderChange(event.target.value as SortValue)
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
        {isLoading ? <p className={styles.status}>Loading posts...</p> : null}

        {!isLoading && !error && currentPosts?.nodes.length === 0 ? (
          <p className={styles.status}>No posts found.</p>
        ) : null}

        {currentPosts?.nodes.length ? (
          <BlogPostsGrid posts={currentPosts.nodes} />
        ) : null}

        {pageNumbers.length > 1 ? (
          <nav className={styles.pagination} aria-label="Blog pagination">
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

            {hasNextPage ? (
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
