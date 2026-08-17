import type { AcfLink, LayoutBlockData } from "@/lib/wordpress";
import styles from "./LayoutBlock.module.scss";

type LayoutBlockProps = {
  block: LayoutBlockData;
};

type LinkVariant = "button" | "textLink" | "download";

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

function BlockLink({
  link,
  variant,
}: {
  link: AcfLink;
  variant: LinkVariant;
}) {
  if (!link.url || !link.title) {
    return null;
  }

  const target = link.target || undefined;

  return (
    <a
      className={styles[variant]}
      href={normalizeWordpressUrl(link.url)}
      rel={target === "_blank" ? "noreferrer" : undefined}
      target={target}
    >
      {link.title}
    </a>
  );
}

function hasOption(options: string[] | null, value: string): boolean {
  return options?.some((option) => option.toLowerCase() === value) ?? false;
}

function getTypeClass(type: string[] | null): string {
  const selectedType = type?.[0]?.toLowerCase() ?? "";

  if (selectedType.includes("image left")) {
    return styles.imageLeft;
  }

  if (selectedType.includes("text both")) {
    return styles.textBothSides;
  }

  if (selectedType.includes("download")) {
    return styles.textWithDownload;
  }

  return styles.textLeft;
}

function getSectionClass(sectionClass: string[] | null): string {
  if (hasOption(sectionClass, "section--secondary")) {
    return styles.secondary;
  }

  if (hasOption(sectionClass, "section--primary")) {
    return styles.primary;
  }

  return "";
}

function getImageClass(imageClass: string | null): string {
  if (imageClass === "moon-img") {
    return styles.moonImage;
  }

  if (imageClass === "image-70") {
    return styles.image70;
  }

  return "";
}

export function LayoutBlock({ block }: LayoutBlockProps) {
  const image = block.bild?.node;
  const imageSource = image?.sourceUrl;
  const downloads =
    block.downloadLink
      ?.map((download) => download.link)
      .filter((link): link is AcfLink => Boolean(link?.url && link.title)) ?? [];
  const hasImage = Boolean(imageSource);
  const hasRightColumn = Boolean(block.textRight || downloads.length);
  const className = [
    styles.layout,
    getSectionClass(block.sectionClass),
    hasOption(block.mode, "darkmode") ? styles.dark : styles.light,
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");
  const gridClassName = [
    styles.grid,
    getTypeClass(block.type),
    hasImage ? "" : styles.noImage,
  ]
    .filter(Boolean)
    .join(" ");
  const imageClassName = [styles.image, getImageClass(block.imageClass)]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      className={className}
      data-image-class={block.imageClass || undefined}
      data-section-class={block.sectionClass?.join(" ") || undefined}
      data-type={block.type?.join(" ") || undefined}
    >
      <div className={styles.inner}>
        <div className={gridClassName}>
          <div className={styles.copy}>
            {block.headline ? (
              <h2
                className={styles.headline}
                dangerouslySetInnerHTML={{ __html: block.headline }}
              />
            ) : null}

            {block.text ? (
              <div
                className={styles.text}
                dangerouslySetInnerHTML={{ __html: block.text }}
              />
            ) : null}

            <div className={styles.actions}>
              {block.button ? (
                <BlockLink link={block.button} variant="button" />
              ) : null}
              {block.link ? (
                <BlockLink link={block.link} variant="textLink" />
              ) : null}
            </div>
          </div>

          {hasRightColumn ? (
            <div className={styles.copyRight}>
              {block.textRight ? (
                <div
                  className={styles.text}
                  dangerouslySetInnerHTML={{ __html: block.textRight }}
                />
              ) : null}

              {downloads.length ? (
                <ul className={styles.downloads}>
                  {downloads.map((download) => (
                    <li key={`${download.title}-${download.url}`}>
                      <BlockLink link={download} variant="download" />
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}

          {imageSource ? (
            <figure className={styles.figure}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={image?.altText || ""}
                className={imageClassName}
                height={image?.mediaDetails?.height ?? undefined}
                src={imageSource}
                width={image?.mediaDetails?.width ?? undefined}
              />
              {block.imageText ? (
                <figcaption className={styles.caption}>
                  {block.imageText}
                </figcaption>
              ) : null}
            </figure>
          ) : null}
        </div>
      </div>
    </section>
  );
}
