import Link from "next/link";
import { getGridGalleryItems, type GridGalleryItemData } from "@/lib/wordpress";
import styles from "./GridGallery.module.scss";
import { spaceGrotesk } from "@/app/fonts";

const WORDPRESS_HOSTNAME =
  process.env.WORDPRESS_HOSTNAME || "iota.lizaland.de";

function getArtistHref(url: string): string {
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

function GalleryItem({ item }: { item: GridGalleryItemData }) {
  if (!item.artistUrl) {
    throw new Error(
      `Moon gallery item ${item.databaseId} is missing its artist URL.`,
    );
  }

  return (
    <Link
      aria-label={item.artist || "View artist submission"}
      className={styles.item}
      href={getArtistHref(item.artistUrl)}
      prefetch={false}
    >
      {item.featuredImage?.sourceUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          alt={item.featuredImage.altText ?? ""}
          className={styles.image}
          src={item.featuredImage.sourceUrl}
          title={item.featuredImage.title ?? undefined}
        />
      ) : null}
    </Link>
  );
}

export async function GridGallery() {
  const items = await getGridGalleryItems();

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.toolbarRow}>
          <Link
            aria-label="Moon Gallery home"
            className={styles.logo}
            href="/"
          />
          <nav className={styles.homeNavigation} aria-label="Gallery home">
            <Link className={`${styles.homeLink} ${spaceGrotesk.className}`}  href="/">
              HOME
            </Link>
          </nav>
        </div>
      </div>
      <div className={styles.grid}>
        {items.map((item) => (
          <GalleryItem item={item} key={item.databaseId} />
        ))}
      </div>
    </div>
  );
}
