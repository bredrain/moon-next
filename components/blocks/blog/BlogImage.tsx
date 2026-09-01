import type { BlogImageData } from "@/lib/wordpress";
import { BlogPostMedia } from "./BlogPostMedia";
import styles from "./BlogImage.module.scss";

type BlogImageProps = {
  block: BlogImageData;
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

export function BlogImage({ block }: BlogImageProps) {
  if (!block.image?.node?.sourceUrl) {
    return null;
  }

  return (
    <section className={styles.imageBlock}>
      <div className={styles.container}>
        <figure
          className={styles.inner}
          style={{ maxWidth: getMaxWidth(block.imageMaxWidth) }}
        >
          <BlogPostMedia className={styles.image} image={block.image} />
          {block.imageBottomText ? (
            <figcaption
              className={styles.caption}
              dangerouslySetInnerHTML={{ __html: block.imageBottomText }}
            />
          ) : null}
        </figure>
      </div>
    </section>
  );
}
