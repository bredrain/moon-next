import type { AcfImage } from "@/lib/wordpress";
import { BlogPostMedia } from "./BlogPostMedia";
import styles from "./BlogPostImageFigure.module.scss";

type BlogPostImageFigureProps = {
  image: AcfImage;
  imageBottomText: string | null;
  imageMaxWidth: string | null;
};

function getMaxWidth(value: string | null): string | undefined {
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    return undefined;
  }

  if (/^\d+$/.test(trimmedValue)) {
    return `${trimmedValue}px`;
  }

  return trimmedValue;
}

export function BlogPostImageFigure({
  image,
  imageBottomText,
  imageMaxWidth,
}: BlogPostImageFigureProps) {
  if (!image?.node?.sourceUrl) {
    return null;
  }

  return (
    <figure
      className={styles.figure}
      style={{ maxWidth: getMaxWidth(imageMaxWidth) }}
    >
      <BlogPostMedia className={styles.image} image={image} />
      {imageBottomText ? (
        <figcaption
          className={styles.caption}
          dangerouslySetInnerHTML={{ __html: imageBottomText }}
        />
      ) : null}
    </figure>
  );
}
