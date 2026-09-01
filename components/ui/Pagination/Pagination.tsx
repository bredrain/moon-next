import styles from "./Pagination.module.scss";

type PaginationVariant = "default" | "compact";

type PaginationProps = {
  ariaLabel: string;
  currentPage: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  isLoading?: boolean;
  onPageChange: (page: number) => void;
  pages: number[];
  variant?: PaginationVariant;
};

export function Pagination({
  ariaLabel,
  currentPage,
  hasNextPage = false,
  hasPreviousPage = false,
  isLoading = false,
  onPageChange,
  pages,
  variant = "default",
}: PaginationProps) {
  if (pages.length <= 1) {
    return null;
  }

  const className = [
    styles.pagination,
    variant === "compact" ? styles.compact : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav className={className} aria-label={ariaLabel}>
      {hasPreviousPage ? (
        <button
          className={styles.button}
          disabled={isLoading}
          onClick={() => onPageChange(currentPage - 1)}
          type="button"
          aria-label="Previous page"
        >
          &lt;
        </button>
      ) : null}

      {pages.map((pageNumber) => (
        <button
          aria-current={pageNumber === currentPage ? "page" : undefined}
          className={styles.button}
          disabled={isLoading && pageNumber !== currentPage}
          key={pageNumber}
          onClick={() => onPageChange(pageNumber)}
          type="button"
        >
          {pageNumber}
        </button>
      ))}

      {hasNextPage ? (
        <button
          className={styles.button}
          disabled={isLoading}
          onClick={() => onPageChange(currentPage + 1)}
          type="button"
        >
          &gt;
        </button>
      ) : null}
    </nav>
  );
}
