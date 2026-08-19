import type { CSSProperties } from "react";
import type { AcfLink, HeroBlockData } from "@/lib/wordpress";
import styles from "./HeroBlock.module.scss";

type HeroBlockProps = {
  block: HeroBlockData;
};

function normalizeWordpressUrl(url: string): string {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname === "iota.lizaland.de") {
      return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
    }
  } catch {
    return url;
  }

  return url;
}

function HeroButton({ link }: { link: AcfLink }) {
  if (!link.url || !link.title) {
    return null;
  }

  const target = link.target || undefined;

  return (
    <a
      className={styles.button}
      href={normalizeWordpressUrl(link.url)}
      rel={target === "_blank" ? "noreferrer" : undefined}
      target={target}
    >
      {link.title}
    </a>
  );
}

export function HeroBlock({ block }: HeroBlockProps) {
  const image = block.bild?.node;
  const buttons = [block.button1, block.button2].filter(
    (button): button is AcfLink => Boolean(button?.url && button.title),
  );
  const className = [
    styles.hero,
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");
  const imageStyle = image?.sourceUrl
    ? ({
        backgroundImage: `url("${image.sourceUrl}")`,
      } satisfies CSSProperties)
    : undefined;

  return (
    <section className={className}>
      <div className={styles.content}>
        <div className={styles.inner}>
          {block.headline ? (
            <h1
              className={styles.headline}
              dangerouslySetInnerHTML={{ __html: block.headline }}
            />
          ) : null}

          {buttons.length ? (
            <div className={styles.actions}>
              {buttons.map((button) => (
                <HeroButton
                  key={`${button.title}-${button.url}`}
                  link={button}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {image?.sourceUrl ? (
        <div className={styles.imagewrap}>
          <div
            aria-label={image.altText || image.title || undefined}
            className={styles.image}
            role={image.altText || image.title ? "img" : undefined}
            style={imageStyle}
          />
        </div>
      ) : null}
    </section>
  );
}
