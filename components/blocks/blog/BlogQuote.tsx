import type { BlogQuoteData } from "@/lib/wordpress";
import { BlogPostRichText } from "./BlogPostRichText";
import styles from "./BlogQuote.module.scss";

type BlogQuoteProps = {
  block: BlogQuoteData;
};

export function BlogQuote({ block }: BlogQuoteProps) {
  if (!block.text && !block.author) {
    return null;
  }

  return (
    <section className={styles.quoteBlock}>
      <div className={styles.inner}>
        {block.text ? (
          <blockquote className={styles.quote}>
            <BlogPostRichText className={styles.text} value={block.text} />
          </blockquote>
        ) : null}

        {block.author ? <p className={styles.author}>{block.author}</p> : null}
      </div>
    </section>
  );
}
