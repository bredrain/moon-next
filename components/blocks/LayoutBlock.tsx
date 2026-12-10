import { Button } from "@/components/ui/Button/Button";
import { Heading } from "@/components/ui/Heading/Heading";
import { AddToCalendar } from "@/components/ui/AddToCalendar/AddToCalendar";
import type { AcfLink, LayoutBlockData } from "@/lib/wordpress";
import styles from "./LayoutBlock.module.scss";

type LayoutBlockProps = {
  block: LayoutBlockData;
  timezone?: string | null;
};

type LinkVariant = "textLink" | "download";

type LayoutType =
  | "textLeft"
  | "imageLeft"
  | "textBothSides"
  | "download"
  | "twoThirds";

const WORDPRESS_HOSTNAME =
  process.env.WORDPRESS_HOSTNAME || "iota.lizaland.de";

function normalizeWordpressUrl(url: string): string {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname === WORDPRESS_HOSTNAME) {
      return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
    }
  } catch {
    return url;
  }

  return url;
}

function BlockLink({ link, variant }: { link: AcfLink; variant: LinkVariant }) {
  if (!link.url || !link.title) {
    return null;
  }

  const target = link.target || undefined;

  return (
    <a
      className={styles[variant]}
      href={normalizeWordpressUrl(link.url)}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      target={target}
    >
      {link.title}
    </a>
  );
}

function Actions({ block }: LayoutBlockProps) {
  if (!block.button && !block.link) {
    return null;
  }

  return (
    <div className={styles.actions}>
      {block.button ? (
        <Button link={block.button} variant="primary" className={styles.btn} />
      ) : null}

      {block.link ? <BlockLink link={block.link} variant="textLink" /> : null}
    </div>
  );
}

function Calendar({ block, timezone }: LayoutBlockProps) {
  if (!block.showAddToCalendar) {
    return null;
  }

  return (
    <AddToCalendar
      event={{
        title: block.eventTitle,
        start: block.startDateTime,
        end: block.endDateTime,
        description: block.description,
        location: block.location,
        url: block.eventUrl,
      }}
      timezone={timezone}
    />
  );
}

function ImageContent({ block }: LayoutBlockProps) {
  const image = block.bild?.node;

  if (!image?.sourceUrl) {
    return null;
  }

  const imageClassName = [
    styles.image,
    block.imageClass === "moon-img" ? styles.moonImage : "",
    block.imageClass === "image-70" ? styles.image70 : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <figure className={styles.figure}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        alt={image.altText ?? ""}
        className={imageClassName}
        height={image.mediaDetails?.height ?? undefined}
        src={image.sourceUrl}
        width={image.mediaDetails?.width ?? undefined}
      />

      {block.imageText ? (
        <figcaption className={styles.caption}>{block.imageText}</figcaption>
      ) : null}
    </figure>
  );
}

function Downloads({ block }: LayoutBlockProps) {
  const downloads =
    block.downloadLink
      ?.map((download) => download.link)
      .filter((link): link is AcfLink => Boolean(link?.url && link.title)) ??
    [];

  if (!downloads.length) {
    return null;
  }

  return (
    <ul className={styles.downloads}>
      {downloads.map((download) => (
        <BlockLink
          key={`${download.title}-${download.url}`}
          link={download}
          variant="download"
        />
      ))}
    </ul>
  );
}

function TextLeftLayout({ block, timezone }: LayoutBlockProps) {
  const hasImage = Boolean(block.bild?.node?.sourceUrl);

  return (
    <div
      className={[
        styles.grid,
        styles.textLeftLayout,
        !hasImage ? styles.noImage : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.copy}>
        {block.headline ? (
          <Heading
            as="h2"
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

        <Actions block={block} />
        <Calendar block={block} timezone={timezone} />
      </div>

      {hasImage ? <ImageContent block={block} /> : null}
    </div>
  );
}

function ImageLeftLayout({ block, timezone }: LayoutBlockProps) {
  const hasImage = Boolean(block.bild?.node?.sourceUrl);

  return (
    <div
      className={[
        styles.grid,
        styles.imageLeftLayout,
        !hasImage ? styles.noImage : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {hasImage ? <ImageContent block={block} /> : null}

      <div className={styles.copy}>
        {block.headline ? (
          <Heading
            as="h2"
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

        <Actions block={block} />
        <Calendar block={block} timezone={timezone} />
      </div>
    </div>
  );
}

function TextBothSidesLayout({ block, timezone }: LayoutBlockProps) {
  return (
    <div className={[styles.grid, styles.textBothSidesLayout].join(" ")}>
      <div className={styles.copy}>
        {block.headline ? (
          <Heading
            as="h2"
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

        <Actions block={block} />
        <Calendar block={block} timezone={timezone} />
      </div>

      {block.textRight ? (
        <div className={styles.copyRight}>
          <div
            className={styles.text}
            dangerouslySetInnerHTML={{ __html: block.textRight }}
          />
        </div>
      ) : null}
    </div>
  );
}

function DownloadLayout({ block, timezone }: LayoutBlockProps) {
  return (
    <div className={styles.downloadInner}>
      {block.headline ? (
        <Heading
          as="h2"
          className={styles.headline}
          dangerouslySetInnerHTML={{ __html: block.headline }}
        />
      ) : null}

      <div className={[styles.grid, styles.downloadLayout].join(" ")}>
        <div className={styles.copy}>
          {block.text ? (
            <div
              className={styles.text}
              dangerouslySetInnerHTML={{ __html: block.text }}
            />
          ) : null}

          <Actions block={block} />
          <Calendar block={block} timezone={timezone} />
        </div>

        <div className={styles.copyRight}>
          {block.textRight ? (
            <div
              className={styles.text}
              dangerouslySetInnerHTML={{ __html: block.textRight }}
            />
          ) : null}

          <Downloads block={block} />
        </div>
      </div>
    </div>
  );
}

function TwoThirdsLayout({ block, timezone }: LayoutBlockProps) {
  return (
    <div className={styles.twoThirdsLayout}>
      <div className={styles.twoThirdsHeading}>
        {block.headline ? (
          <Heading
            as="h4"
            className={styles.headline}
            dangerouslySetInnerHTML={{ __html: block.headline }}
          />
        ) : null}
        <Calendar block={block} timezone={timezone} />
      </div>

      {block.text ? (
        <div
          className={styles.text}
          dangerouslySetInnerHTML={{ __html: block.text }}
        />
      ) : null}
    </div>
  );
}

function hasOption(options: string[] | null, value: string): boolean {
  return (
    options?.some((option) => option.toLowerCase() === value.toLowerCase()) ??
    false
  );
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

function getLayoutType(type: string[] | null): LayoutType {
  const selectedType = type?.[0]?.toLowerCase() ?? "";

  if (selectedType.includes("2/3") || selectedType.includes("two thirds")) {
    return "twoThirds";
  }

  if (selectedType.includes("image left")) {
    return "imageLeft";
  }

  if (selectedType.includes("text both")) {
    return "textBothSides";
  }

  if (selectedType.includes("download")) {
    return "download";
  }

  return "textLeft";
}

export function LayoutBlock({ block, timezone }: LayoutBlockProps) {
  const layoutType = getLayoutType(block.type);

  const className = [
    styles.layout,
    getSectionClass(block.sectionClass),
    hasOption(block.mode, "darkmode") ? styles.dark : styles.light,
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  function renderLayout() {
    switch (layoutType) {
      case "imageLeft":
        return <ImageLeftLayout block={block}  timezone={timezone} />;

      case "textBothSides":
        return <TextBothSidesLayout block={block} timezone={timezone} />;

      case "download":
        return <DownloadLayout block={block} timezone={timezone} />;

      case "twoThirds":
        return <TwoThirdsLayout block={block} timezone={timezone} />;

      case "textLeft":
      default:
        return <TextLeftLayout block={block} timezone={timezone} />;
    }
  }

  return (
    <section
      className={className}
      data-image-class={block.imageClass || undefined}
      data-section-class={block.sectionClass?.join(" ") || undefined}
      data-type={block.type?.join(" ") || undefined}
    >
      <div className={styles.inner}>{renderLayout()}</div>
    </section>
  );
}
