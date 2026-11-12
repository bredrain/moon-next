import type { CSSProperties } from "react";
import type { BlogHeroData, BlogPostDetailData } from "@/lib/wordpress";
import { Heading } from "@/components/ui/Heading/Heading";
import styles from "./BlogHero.module.scss";

type BlogHeroProps = {
  block: BlogHeroData;
  post: BlogPostDetailData;
  headingLevel?: "h1" | "h2";
};

export function BlogHero({
  block,
  headingLevel = "h1",
  post,
}: BlogHeroProps) {
  const image = block.image?.node;
  const category = post.categories?.nodes?.[0];
  const keywords =
    block.keyWords?.filter((keyword) => Boolean(keyword.title)) ?? [];
  const imageStyle = image?.sourceUrl
    ? ({
        backgroundImage: `url("${image.sourceUrl}")`,
      } satisfies CSSProperties)
    : undefined;

  return (
    <section className={styles.hero}>
      <div className={styles.content}>
        <div className={styles.copy}>
          {category?.name ? (
            <span className={styles.category}>{category.name}</span>
          ) : null}

          {block.title ? (
            <Heading
              as={headingLevel}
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

      <div className={styles.imageWrapper}>
        {image?.sourceUrl ? (
          <div
            aria-label={image.altText || undefined}
            className={styles.image}
            role={image.altText ? "img" : undefined}
            style={imageStyle}
          />
        ) : null}
      </div>

      {block.writtenBy || block.publishedDate ? (
        <div className={styles.bottom}>
          <div className={styles.bottomInner}>
            <div className={styles.bottomInfo}>
              {block.writtenBy ? (
                <div className={styles.bottomInfoItem}>
                  <span>WRITTEN BY</span>
                  <span>{block.writtenBy}</span>
                </div>
              ) : null}

              {block.publishedDate ? (
                <div className={styles.bottomInfoItem}>
                  <span>PUBLISHED</span>
                  <time dateTime={block.publishedDate}>
                    {block.publishedDate}
                  </time>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
