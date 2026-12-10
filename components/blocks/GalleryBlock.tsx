"use client";
import { Button } from "@/components/ui/Button/Button";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import Slider from "react-slick";
import type {
  AcfImage,
  AcfLink,
  GalleryBlockData,
  GalleryImageData,
  WorkshopData,
} from "@/lib/wordpress";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import styles from "./GalleryBlock.module.scss";

type GalleryBlockProps = {
  block: GalleryBlockData;
};

type EventsGalleryProps = {
  block: GalleryBlockData;
  workshops: WorkshopData[];
};

type GalleryItem = {
  author: string | null;
  desc: string | null;
  image: AcfImage;
  link: AcfLink | null;
  status: string | null;
};

const WORDPRESS_HOSTNAME =
  process.env.WORDPRESS_HOSTNAME || "iota.lizaland.de";

function useIsMobilePeopleSlider(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mediaQuery.matches);

    update();
    mediaQuery.addEventListener("change", update);

    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  return isMobile;
}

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

function GalleryImage({
  className,
  image,
}: {
  className: string;
  image?: AcfImage;
}) {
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

function OptimizedGalleryImage({
  className,
  image,
  sizes,
}: {
  className: string;
  image?: AcfImage;
  sizes: string;
}) {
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

function hasType(block: GalleryBlockData, value: string): boolean {
  return (
    block.type?.some((type) => type.toLowerCase().includes(value)) ?? false
  );
}

function stripHtml(value: string | null): string | null {
  if (!value) {
    return null;
  }

  return value.replace(/<[^>]*>/g, "").trim();
}

function getFallbackItems(block: GalleryBlockData): GalleryItem[] {
  return [
    {
      author: block.author || stripHtml(block.subtitle1),
      desc: block.desc,
      image: block.bild1,
      link: null,
      status: block.status1,
    },
    {
      author: stripHtml(block.subtitle2),
      desc: null,
      image: block.bild2,
      link: block.link2,
      status: block.status2,
    },
    {
      author: stripHtml(block.subtitle3),
      desc: null,
      image: block.bild3,
      link: block.link3,
      status: block.status3,
    },
  ].filter((item) => item.image?.node?.sourceUrl);
}

function getPeopleItems(block: GalleryBlockData): GalleryItem[] {
  if (block.images?.length) {
    return block.images
      .map((image: GalleryImageData) => ({
        author: image.author,
        desc: image.desc,
        image: image.bild,
        link: null,
        status: null,
      }))
      .filter((item) => item.image?.node?.sourceUrl);
  }

  return getFallbackItems(block);
}

function getImageItems(block: GalleryBlockData): GalleryItem[] {
  if (block.images?.length) {
    return block.images
      .map((image) => ({
        author: image.author,
        desc: image.desc,
        image: image.bild,
        link: null,
        status: null,
      }))
      .filter((item) => item.image?.node?.sourceUrl);
  }

  return getFallbackItems(block);
}

function renderIntro(block: GalleryBlockData, action?: AcfLink | null) {
  return (
    <div className={styles.intro}>
      <div>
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
      </div>
      {action ? (
        <Button className={styles.btn} variant="secondary" link={action} />
      ) : null}
    </div>
  );
}

function PeopleGallery({ block }: GalleryBlockProps) {
  const items = useMemo(() => getPeopleItems(block), [block]);
  const [activeIndex, setActiveIndex] = useState(0);
  const isMobile = useIsMobilePeopleSlider();
  const activeItem = items[activeIndex] ?? items[0];

  const sliderSettings = {
    afterChange: setActiveIndex,
    arrows: false,
    dots: true,
    infinite: false,
    slidesToScroll: 1,
    slidesToShow: 1,
    swipe: true,
    touchMove: true,
  };

  if (!activeItem) {
    return null;
  }

  return (
    <>
      {renderIntro(block, block.btn)}

      <div className={styles.peopleDesktop}>
        <article className={styles.personFeatured}>
          <GalleryImage
            className={styles.personFeaturedImage}
            image={activeItem.image}
          />
          <div className={styles.personMeta}>
            {activeItem.author ? (
              <h4 className={styles.personName}>{activeItem.author}</h4>
            ) : null}
            {activeItem.desc ? (
              <span
                className={styles.personDesc}
                dangerouslySetInnerHTML={{ __html: activeItem.desc }}
              />
            ) : null}
            {activeItem.status ? (
              <span className={styles.status}>{activeItem.status}</span>
            ) : null}
          </div>
        </article>

        <div className={styles.peopleGrid}>
          {items.map((item, index) => {
            return (
              <button
                className={styles.personThumb}
                key={`${item.author}-${item.image?.node?.sourceUrl}`}
                onClick={() => setActiveIndex(index)}
                type="button"
              >
                <GalleryImage
                  className={styles.personThumbImage}
                  image={item.image}
                />
                <span className={styles.srOnly}>{item.author}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isMobile ? (
        <div className={styles.peopleMobile}>
          <Slider className={styles.peopleSlider} {...sliderSettings}>
            {items.map((item, index) => (
              <article
                className={styles.mobilePersonCard}
                key={`${item.author}-${index}`}
              >
                <GalleryImage
                  className={styles.mobilePersonImage}
                  image={item.image}
                />
                <div className={styles.personMeta}>
                  {item.author ? (
                    <h4 className={styles.personName}>{item.author}</h4>
                  ) : null}
                  {item.desc ? (
                    <span
                      className={styles.personDesc}
                      dangerouslySetInnerHTML={{ __html: item.desc }}
                    />
                  ) : null}
                  {item.status ? (
                    <span className={styles.status}>{item.status}</span>
                  ) : null}
                </div>
              </article>
            ))}
          </Slider>
        </div>
      ) : null}
    </>
  );
}

function EventsGallery({ block, workshops }: EventsGalleryProps) {
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const events = workshops
    .filter((event) => {
      if (!event.workshop?.date) {
        return false;
      }

      return new Date(event.workshop.date) <= today;
    })
    .sort((a, b) => {
      const dateA = new Date(a.workshop!.date!).getTime();
      const dateB = new Date(b.workshop!.date!).getTime();

      return dateB - dateA;
    })
    .slice(0, 3);

  return (
    <>
      {renderIntro(block, block.btn)}

      {events.length ? (
        <div className={styles.events}>
          {events.map((event, index) => {
            return (
              <div
                className={styles.eventCard}

                key={`${event.databaseId}-${index}`}
              >
                <OptimizedGalleryImage
                  className={styles.eventImage}
                  image={event.workshop?.workshopImage}
                  sizes="(min-width: 1200px) 200px, (min-width: 768px) 25vw, calc(100vw - 24px)"
                />

                <div className={styles.eventDate}>
                  <h5>
                    <span>
                      {" "}
                      {event.workshop?.date
                        ? new Intl.DateTimeFormat("en-GB", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "2-digit",
                          }).format(new Date(event.workshop.date))
                        : null}
                    </span>
                  </h5>
                </div>

                <div className={styles.eventBody}>
                  {event.title ? (
                    <h5 className={styles.eventTitle}>{event.title}</h5>
                  ) : null}

                  {event.workshop?.aboutEvent ? (
                    <div
                      className={styles.eventText}
                      dangerouslySetInnerHTML={{
                        __html: event.workshop.aboutEvent,
                      }}
                    />
                  ) : null}
                </div>

                <a
                  href={event.uri ? normalizeWordpressUrl(event.uri) : "#"}
                  className={styles.eventArrowWrapper}
                >
                  <div className={styles.eventArrow} aria-hidden="true"></div>
                </a>
              </div>
            );
          })}
        </div>
      ) : null}
    </>
  );
}

function ImagesGallery({ block }: GalleryBlockProps) {
  const items = getImageItems(block);
  const [mainItem, ...sideItems] = items;

  if (!mainItem) {
    return null;
  }

  return (
    <>
      {renderIntro(block, null)}

      <div className={styles.openCalls}>
        <div className={styles.openCallMain}>
          <GalleryImage
            className={styles.openCallMainImage}
            image={mainItem.image}
          />

          <div className={styles.openCallMainMeta}>
            {mainItem.author ? (
              <p>
                <strong
                  className={styles.openCallTitle}
                  dangerouslySetInnerHTML={{ __html: mainItem.author }}
                />
              </p>
            ) : null}

            {block.eventBtn ? (
              <Button
                className={styles.btn}
                variant="secondary"
                link={block.eventBtn}
              />
            ) : null}
          </div>
        </div>

        <div className={styles.openCallSide}>
          {sideItems.map((item, index) => (
            <a
              className={styles.openCallSmall}
              href={item.link?.url ? normalizeWordpressUrl(item.link.url) : "#"}
              key={`${item.author}-${index}`}
              rel={
                item.link?.target === "_blank"
                  ? "noopener noreferrer"
                  : undefined
              }
              target={item.link?.target || undefined}
            >
              {item.status ? (
                <span className={styles.badge}>{item.status}</span>
              ) : null}
              <GalleryImage
                className={styles.openCallSmallImage}
                image={item.image}
              />
              {item.author ? (
                <p>
                  <strong
                    className={styles.openCallSmallTitle}
                    dangerouslySetInnerHTML={{ __html: item.author }}
                  />
                </p>
              ) : null}
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
export function GalleryBlock({ block, workshops }: EventsGalleryProps) {
  const isPeople = hasType(block, "people") || hasType(block, "persons");

  const isEvents = hasType(block, "events");

  const className = [
    styles.gallery,
    isPeople ? styles.people : "",
    isEvents ? styles.eventVariant : "",
    hasType(block, "images") ? styles.imageVariant : "",
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={className}>
      <div className={styles.inner}>
        {isPeople ? <PeopleGallery block={block} /> : null}

        {isEvents ? (
          <EventsGallery block={block} workshops={workshops} />
        ) : null}

        {!isPeople && !isEvents ? <ImagesGallery block={block} /> : null}
      </div>
    </section>
  );
}
