import type { BlogImageData } from "@/lib/wordpress";
import { BlogPostImageFigure } from "./BlogPostImageFigure";
import styles from "./BlogImage.module.scss";

type BlogImageProps = {
  block: BlogImageData;
};

export function BlogImage({ block }: BlogImageProps) {
  if (!block.image?.node?.sourceUrl) {
    return null;
  }

  return (
    <section className={styles.imageBlock}>
      <div className={styles.inner}>
        <BlogPostImageFigure
          image={block.image}
          imageBottomText={block.imageBottomText}
          imageMaxWidth={block.imageMaxWidth}
        />
      </div>
    </section>
  );
}
