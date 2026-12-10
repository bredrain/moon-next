"use client";

import { Button } from "@/components/ui/Button/Button";
import Image from "next/image";
import type {
  AcfImage,
  AcfLink,
  InfoBlockData,
  InfoBlockImageData,
} from "@/lib/wordpress";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import styles from "./InfoBlock.module.scss";

type InfoBlockProps = {
  block: InfoBlockData;
};

type ImageProps = {
  image: AcfImage;
  className: string;
};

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

function BlockImage({ image, className }: ImageProps) {
  const node = image?.node;

  if (!node?.sourceUrl) {
    return null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={node.altText ?? ""}
      className={className}
      height={node.mediaDetails?.height ?? undefined}
      sizes={node.sizes ?? undefined}
      src={node.sourceUrl}
      srcSet={node.srcSet ?? undefined}
      width={node.mediaDetails?.width ?? undefined}
    />
  );
}

function OptimizedBlockImage({
  image,
  className,
  sizes,
}: ImageProps & { sizes: string }) {
  const node = image?.node;
  const width = node?.mediaDetails?.width;
  const height = node?.mediaDetails?.height;

  if (!node?.sourceUrl) {
    return null;
  }

  if (!width || !height) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        alt={node.altText ?? ""}
        className={className}
        loading="lazy"
        sizes={sizes}
        src={node.sourceUrl}
        srcSet={node.srcSet ?? undefined}
      />
    );
  }

  return (
    <Image
      alt={node.altText ?? ""}
      className={className}
      height={height}
      loading="lazy"
      sizes={sizes}
      src={node.sourceUrl}
      width={width}
    />
  );
}

function TextLink({ link, className }: { link: AcfLink; className: string }) {
  if (!link.url || !link.title) {
    return null;
  }

  const target = link.target || undefined;

  return (
    <a
      className={className}
      href={normalizeWordpressUrl(link.url)}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      target={target}
    >
      {link.title}
    </a>
  );
}

function hasType(block: InfoBlockData, value: string): boolean {
  return (
    block.type?.some((type) => type.toLowerCase().includes(value)) ?? false
  );
}

function isWithoutImage(block: InfoBlockData): boolean {
  return hasType(block, "without image");
}

function isPartners(block: InfoBlockData): boolean {
  return hasType(block, "partners");
}

function isAnbi(block: InfoBlockData): boolean {
  return hasType(block, "anbi");
}

function isArtistTextSlider(block: InfoBlockData): boolean {
  return hasType(block, "artist with text slider");
}

function getCaption(item: InfoBlockImageData): string | null {
  return item.desc || item.author || null;
}

function RichText({
  className,
  value,
}: {
  className: string;
  value: string | null;
}) {
  if (!value) {
    return null;
  }

  return (
    <div className={className} dangerouslySetInnerHTML={{ __html: value }} />
  );
}

function ArtistInfo({ block }: InfoBlockProps) {
  const images =
    block.images?.filter((item) => item.bild?.node?.sourceUrl) ?? [];
  const links =
    block.links
      ?.map((item) => item.link)
      .filter((link): link is AcfLink => Boolean(link?.url && link.title)) ??
    [];
  const sliderSettings = {
    arrows: false,
    dots: images.length > 1,
    infinite: false,
    slidesToScroll: 1,
    slidesToShow: 1,
    swipe: true,
    touchMove: true,
    fade: true,
  };
  const imageSizes =
    "(min-width: 1400px) 560px, (min-width: 992px) 45vw, calc(100vw - 40px)";

  return (
    <div className={styles.artistShell}>
      {block.headline ? (
        <h2
          className={styles.artistHeadline}
          dangerouslySetInnerHTML={{ __html: block.headline }}
        />
      ) : null}

      <div className={styles.artistCard}>
        {images.length ? (
          <div className={styles.artistMedia}>
            <Slider className={styles.artistSlider} {...sliderSettings}>
              {images.map((item, index) => (
                <figure
                  className={styles.artistFigure}
                  key={`${item.bild?.node?.sourceUrl}-${index}`}
                >
                  <div className={styles.artistFrame}>
                    <OptimizedBlockImage
                      className={styles.artistImage}
                      image={item.bild}
                      sizes={imageSizes}
                    />
                  </div>
                  {getCaption(item) ? (
                    <figcaption
                      className={styles.artistCaption}
                      dangerouslySetInnerHTML={{ __html: getCaption(item)! }}
                    />
                  ) : null}
                </figure>
              ))}
            </Slider>
          </div>
        ) : null}

        <div className={styles.artistCopy}>
          {block.author ? (
            <h4 className={styles.artistName}>{block.author}</h4>
          ) : null}
          {block.subtitle ? (
            <span className={styles.artistSubtitle}>{block.subtitle}</span>
          ) : null}
          <RichText className={styles.artistText} value={block.text} />
          {block.link ? (
            <TextLink className={styles.artistLink} link={block.link} />
          ) : null}
          {links.length ? (
            <ul className={styles.artistLinks}>
              {links.map((link) => (
                <li key={`${link.title}-${link.url}`}>
                  <TextLink className={styles.artistLink} link={link} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function ArtistTextSliderInfo({ block }: InfoBlockProps) {
  const items =
    block.sliderItems?.filter((item) => item.bild?.node?.sourceUrl) ?? [];
  const sliderSettings = {
    adaptiveHeight: true,
    arrows: false,
    dots: items.length > 1,
    fade: true,
    infinite: false,
    slidesToScroll: 1,
    slidesToShow: 1,
    swipe: true,
    touchMove: true,
  };
  const imageSizes =
    "(min-width: 1400px) 560px, (min-width: 992px) 45vw, calc(100vw - 40px)";

  return (
    <div className={styles.artistShell}>
      {block.headline ? (
        <h2
          className={styles.artistHeadline}
          dangerouslySetInnerHTML={{ __html: block.headline }}
        />
      ) : null}

      {items.length ? (
        <div className= {`${styles.artistCard} ${styles.artistCardSec}`}>
          <Slider
            className={`${styles.artistSlider} ${styles.artistTextSlider}`}
            {...sliderSettings}
          >
            {items.map((item, index) => (
              <div
                className={styles.artistSlide}
                key={`${item.bild?.node?.sourceUrl}-${index}`}
              >
                <div className={styles.artistMedia}>
                  <figure className={styles.artistFigure}>
                    <div className={styles.artistFrame}>
                      <OptimizedBlockImage
                        className={styles.artistImage}
                        image={item.bild}
                        sizes={imageSizes}
                      />
                    </div>
                  </figure>
                </div>

                <div className={styles.artistCopy}>
                  {item.author ? (
                    <h4 className={styles.artistName}>{item.author}</h4>
                  ) : null}
                  {item.subtitle ? (
                    <span>{item.subtitle}</span>
                  ) : null}
                  <RichText className={styles.artistText} value={item.text} />
                </div>
              </div>
            ))}
          </Slider>
        </div>
      ) : null}
    </div>
  );
}

function IconGrid({ block }: InfoBlockProps) {
  const icons = block.icons?.filter((icon) => icon.bild?.node?.sourceUrl) ?? [];

  if (!icons.length) {
    return null;
  }

  return (
    <ul className={styles.icons}>
      {icons.map((icon, index) => (
        <li
          className={styles.iconItem}
          key={`${icon.bild?.node?.sourceUrl}-${index}`}
        >
          <BlockImage className={styles.iconImage} image={icon.bild} />
        </li>
      ))}
    </ul>
  );
}

function PartnersInfo({ block }: InfoBlockProps) {
  const showImage = !isWithoutImage(block);
  const image = block.bild?.node?.sourceUrl ? block.bild : null;

  return (
    <div
      className={[
        styles.panel,
        styles.partnersPanel,
        showImage && image ? styles.withMainImage : styles.withoutMainImage,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.partnersHeader}>
        <div>
          {block.headline ? (
            <h2
              className={styles.panelHeadline}
              dangerouslySetInnerHTML={{ __html: block.headline }}
            />
          ) : null}
          <RichText className={styles.partnersText} value={block.text} />
        </div>
        {block.button ? (
          <Button
            className={styles.partnerButton}
            variant="secondary"
            link={block.button}
          />
        ) : null}
      </div>

      <div className={styles.withimagegrid}>
        {showImage && image ? (
          <figure className={styles.partnersFigure}>
            <BlockImage className={styles.partnersImage} image={image} />
          </figure>
        ) : null}

        <IconGrid block={block} />
      </div>
    </div>
  );
}

function AnbiInfo({ block }: InfoBlockProps) {
  const image = block.bild?.node?.sourceUrl ? block.bild : null;

  return (
    <div className={[styles.panel, styles.anbiPanel].join(" ")}>
      {block.headline ? (
        <h2
          className={styles.panelHeadline}
          dangerouslySetInnerHTML={{ __html: block.headline }}
        />
      ) : null}

      <div className={styles.anbiBody}>
        {image ? (
          <figure className={styles.anbiFigure}>
            <BlockImage className={styles.anbiImage} image={image} />
          </figure>
        ) : null}
        <RichText className={styles.anbiText} value={block.text} />
      </div>
    </div>
  );
}

export function InfoBlock({ block }: InfoBlockProps) {
  const className = [
    styles.info,
    isAnbi(block) ? styles.anbi : "",
    isPartners(block) ? styles.partners : styles.artist,
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      className={className}
      data-type={block.type?.join(" ") || undefined}
    >
      <div className={styles.inner}>
        {isAnbi(block) ? (
          <AnbiInfo block={block} />
        ) : isPartners(block) ? (
          <PartnersInfo block={block} />
        ) : isArtistTextSlider(block) ? (
          <ArtistTextSliderInfo block={block} />
        ) : (
          <ArtistInfo block={block} />
        )}
      </div>
    </section>
  );
}
