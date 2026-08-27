import type { ArtistsListBlockData } from "@/lib/wordpress";
import { getArtists } from "@/lib/wordpress";
import { ArtistsList } from "./ArtistsList";
import styles from "./ArtistsListBlock.module.scss";

type ArtistsListBlockProps = {
  block: ArtistsListBlockData;
};

const ARTISTS_PAGE_SIZE = 10;

export async function ArtistsListBlock({ block }: ArtistsListBlockProps) {
  const initialArtists = await getArtists({
    first: ARTISTS_PAGE_SIZE,
    order: "DESC",
    page: 1,
  });
  const className = [
    styles.artistsList,
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={className}>
      <ArtistsList
        initialArtists={initialArtists}
        pageSize={ARTISTS_PAGE_SIZE}
      />
    </section>
  );
}
