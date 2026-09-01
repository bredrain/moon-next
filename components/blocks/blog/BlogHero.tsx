import type { BlogHeroData } from "@/lib/wordpress";
import { Heading } from "@/components/ui/Heading/Heading";
import { BlogPostMedia } from "./BlogPostMedia";
import styles from "./BlogHero.module.scss";

type BlogHeroProps = {
  block: BlogHeroData;
};

export function BlogHero({ block }: BlogHeroProps) {
  const image = block.image?.node;
  const keywords =
    block.keyWords?.filter((keyword) => Boolean(keyword.title)) ?? [];

  return (
    <section className={styles.hero}>
      <div className={styles.content}>
        <div className={styles.copy}>
          {block.publishedDate ? (
            <time className={styles.date}>{block.publishedDate}</time>
          ) : null}

          {block.title ? (
            <Heading
              as="h1"
              className={styles.title}
              variant="hero"
              dangerouslySetInnerHTML={{ __html: block.title }}
            />
          ) : null}

          {keywords.length ? (
            <ul className={styles.keywords}>
              {keywords.map((keyword, index) => (
                <li key={`${keyword.title}-${index}`}>
                  <span
                    dangerouslySetInnerHTML={{ __html: keyword.title || "" }}
                  />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      {image?.sourceUrl ? (
        <div
          aria-label={image.altText || image.title || undefined}
          className={styles.image}
          role={image.altText || image.title ? "img" : undefined}
        >
          <BlogPostMedia className={styles.imageMedia} image={block.image} />
        </div>
      ) : null}
    </section>
  );
}
