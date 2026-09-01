import type { BlogHeroData } from "@/lib/wordpress";
import { BlogPostMedia } from "./BlogPostMedia";
import styles from "./BlogHero.module.scss";

type BlogHeroProps = {
  block: BlogHeroData;
};

export function BlogHero({ block }: BlogHeroProps) {
  const keywords =
    block.keyWords?.filter((keyword) => Boolean(keyword.title)) ?? [];

  return (
    <section className={styles.hero}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          {block.publishedDate ? (
            <time className={styles.date}>{block.publishedDate}</time>
          ) : null}

          {block.title ? (
            <h1
              className={styles.title}
              dangerouslySetInnerHTML={{ __html: block.title }}
            />
          ) : null}

          {block.writtenBy ? (
            <p className={styles.author}>Written by {block.writtenBy}</p>
          ) : null}

          {keywords.length ? (
            <ul className={styles.keywords}>
              {keywords.map((keyword, index) => (
                <li
                  key={`${keyword.title}-${index}`}
                  dangerouslySetInnerHTML={{ __html: keyword.title || "" }}
                />
              ))}
            </ul>
          ) : null}
        </div>

        <BlogPostMedia className={styles.image} image={block.image} />
      </div>
    </section>
  );
}
