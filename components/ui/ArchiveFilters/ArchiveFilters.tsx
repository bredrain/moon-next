import styles from "./ArchiveFilters.module.scss";

export type ArchiveFilterSortOrder = "ASC" | "DESC";

type ArchiveFiltersProps = {
  onSearchChange: (value: string) => void;
  onSortChange: (value: ArchiveFilterSortOrder) => void;
  searchValue: string;
  sortValue: ArchiveFilterSortOrder;
};

export function ArchiveFilters({
  onSearchChange,
  onSortChange,
  searchValue,
  sortValue,
}: ArchiveFiltersProps) {
  return (
    <div className={styles.filters}>
      <div className={styles.filters__inner}>
        <input
          className={styles.filters__search}
          onChange={(event) => onSearchChange(event.target.value)}
          type="search"
          value={searchValue}
        />

        <div className={styles.filters__sortLabel}>
          <select
            className={styles.filters__sort}
            onChange={(event) =>
              onSortChange(event.target.value as ArchiveFilterSortOrder)
            }
            value={sortValue}
          >
            <option value="DESC">Latest</option>
            <option value="ASC">Oldest</option>
          </select>
        </div>
      </div>
    </div>
  );
}
