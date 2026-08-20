"use client";

import { useEffect, useMemo, useState } from "react";
import Slider from "react-slick";
import type {
  AcfImage,
  AcfLink,
  GalleryBlockData,
  GalleryImageData,
  WorkshopData,
} from "@/lib/wordpress";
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

    if (parsedUrl.hostname === "iota.lizaland.de") {
      return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
    }
  } catch {
    return url;
  }

  return url;
}

function BlockLink({ className, link }: { className: string; link: AcfLink }) {
  if (!link.title || !link.url) {
    return null;
  }

  const target = link.target || undefined;

  return (
    <a
      className={className}
      href={normalizeWordpressUrl(link.url)}
      rel={target === "_blank" ? "noreferrer" : undefined}
      target={target}
    >
      {link.title}
    </a>
  );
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
      alt={node.altText || ""}
      className={className}
      height={node.mediaDetails?.height ?? undefined}
      sizes={node.sizes ?? undefined}
      src={node.sourceUrl}
      srcSet={node.srcSet ?? undefined}
      width={node.mediaDetails?.width ?? undefined}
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
      {action ? <BlockLink className={styles.button} link={action} /> : null}
    </div>
  );
}

function PeopleGallery({ block }: GalleryBlockProps) {
  const items = useMemo(() => getPeopleItems(block), [block]);
  const [activeIndex, setActiveIndex] = useState(0);
  const isMobile = useIsMobilePeopleSlider();
  const activeItem = items[activeIndex] ?? items[0];
  const thumbnailItems = items
    .map((item, index) => ({ item, index }))
    .filter(({ index }) => index !== activeIndex);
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
              <h3 className={styles.personName}>{activeItem.author}</h3>
            ) : null}
            {activeItem.desc ? (
              <p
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
          {thumbnailItems.map(({ item, index }) => {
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
                    <h3 className={styles.personName}>{item.author}</h3>
                  ) : null}
                  {item.desc ? (
                    <p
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
function EventsGallery({
  block,
  workshops,
}: EventsGalleryProps) {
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
              <a
                className={styles.eventCard}
                href={
                  event.uri
                    ? normalizeWordpressUrl(event.uri)
                    : "#"
                }
                key={`${event.databaseId}-${index}`}
              >
                <GalleryImage
                  className={styles.eventImage}
                  image={event.workshop?.workshopImage}
                />

                <div className={styles.eventDate}>
                  {event.workshop?.date
                    ? new Intl.DateTimeFormat("en-GB", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "2-digit",
                      }).format(new Date(event.workshop.date))
                    : null}
                </div>

                <div className={styles.eventBody}>
                  {event.title ? (
                    <h3 className={styles.eventTitle}>
                      {event.title}
                    </h3>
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

                <span
                  className={styles.eventArrow}
                  aria-hidden="true"
                >
                  →
                </span>
              </a>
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
              <h3
                className={styles.openCallTitle}
                dangerouslySetInnerHTML={{ __html: mainItem.author }}
              />
            ) : null}

            {block.eventBtn ? (
              <BlockLink className={styles.button} link={block.eventBtn} />
            ) : null}
          </div>
        </div>

        <div className={styles.openCallSide}>
          {sideItems.map((item, index) => (
            <a
              className={styles.openCallSmall}
              href={item.link?.url ? normalizeWordpressUrl(item.link.url) : "#"}
              key={`${item.author}-${index}`}
              rel={item.link?.target === "_blank" ? "noreferrer" : undefined}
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
                <h3
                  className={styles.openCallSmallTitle}
                  dangerouslySetInnerHTML={{ __html: item.author }}
                />
              ) : null}
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
export function GalleryBlock({
  block,
  workshops,
}: EventsGalleryProps) {
  const isPeople =
    hasType(block, "people") || hasType(block, "persons");

  const isEvents = hasType(block, "events");

  const className = [
    styles.gallery,
    isPeople ? styles.people : "",
    isEvents ? styles.eventVariant : "",
    hasType(block, "images") ? styles.imageVariant : "",
    block.nobottomspacing?.length
      ? styles.noBottomSpacing
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={className}>
      <div className={styles.inner}>
        {isPeople ? (
          <PeopleGallery block={block} />
        ) : null}

        {isEvents ? (
          <EventsGallery
            block={block}
            workshops={workshops}
          />
        ) : null}

        {!isPeople && !isEvents ? (
          <ImagesGallery block={block} />
        ) : null}
      </div>
    </section>
  );
}