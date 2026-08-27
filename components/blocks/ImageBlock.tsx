import type { ImageBlockData } from "@/lib/wordpress/pages";
import styles from "./ImageBlock.module.scss";

type ImageBlockProps = {
  block: ImageBlockData;
};

function hasOption(options: string[] | null, value: string): boolean {
  return options?.some((option) => option.toLowerCase() === value) ?? false;
}

export function ImageBlock({ block }: ImageBlockProps) {
  const image = block.image?.node;

  if (!image?.sourceUrl) {
    return null;
  }

  const className = [
    styles.imageBlock,
    hasOption(block.mode, "darkmode") ? styles.dark : styles.light,
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      className={className}
      data-mode={block.mode?.join(" ") || undefined}
    >
      <div className={styles.inner}>
        <figure className={styles.figure}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={image.altText || image.title || ""}
            className={styles.image}
            height={image.mediaDetails?.height ?? undefined}
            src={image.sourceUrl}
            width={image.mediaDetails?.width ?? undefined}
          />
        </figure>
      </div>
    </section>
  );
}
