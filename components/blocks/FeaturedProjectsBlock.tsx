import { Button } from "@/components/ui";
import type {
  FeaturedProjectItemData,
  FeaturedProjectsBlockData,
} from "@/lib/wordpress";
import styles from "./FeaturedProjectsBlock.module.scss";

type FeaturedProjectsBlockProps = {
  block: FeaturedProjectsBlockData;
};

function hasProjectContent(item: FeaturedProjectItemData): boolean {
  return Boolean(
    item.headline ||
    item.text ||
    item.button?.url ||
    item.image?.node?.sourceUrl ||
    item.imageText,
  );
}

export function FeaturedProjectsBlock({ block }: FeaturedProjectsBlockProps) {
  const items = block.items?.filter(hasProjectContent) ?? [];

  if (!block.headline && !items.length) {
    return null;
  }

  const className = [
    styles.featuredProjects,
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={className}>
      <div className={styles.inner}>
        {block.headline ? (
          <h2
            className={styles.headline}
            dangerouslySetInnerHTML={{ __html: block.headline }}
          />
        ) : null}

        {items.length ? (
          <div className={styles.items}>
            {items.map((item, index) => {
              const image = item.image?.node;
              const imageSource = image?.sourceUrl;

              return (
                <article
                  className={styles.item}
                  key={`${item.headline || "featured-project"}-${index}`}
                >
                  <div className={styles.copy}>
                    {item.headline ? (
                      <h3
                        className={styles.itemHeadline}
                        dangerouslySetInnerHTML={{ __html: item.headline }}
                      />
                    ) : null}

                    {item.text ? (
                      <div
                        className={styles.text}
                        dangerouslySetInnerHTML={{ __html: item.text }}
                      />
                    ) : null}

                    {item.button ? (
                      <Button
                        className={styles.button}
                        link={item.button}
                        variant="secondary"
                      />
                    ) : null}
                  </div>

                  {imageSource ? (
                    <figure className={styles.figure}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={image?.altText || ""}
                        className={styles.image}
                        height={image?.mediaDetails?.height ?? undefined}
                        src={imageSource}
                        width={image?.mediaDetails?.width ?? undefined}
                      />
                      {item.imageText ? (
                        <figcaption className={styles.caption}>
                          {item.imageText}
                        </figcaption>
                      ) : null}
                    </figure>
                  ) : null}
                </article>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
