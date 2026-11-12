import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BlockRenderer } from "@/components/blocks";
import { Footer } from "@/components/layout/Footer/Footer";
import {
  createWordPressMetadata,
  getFooterBottomNavigation,
  getWorkshopBySlug,
  getWordPressSeoByUri,
  type AcfImage,
  type WorkshopSingleData,
} from "@/lib/wordpress";
import { JsonLd } from "@/components/ui/JsonLd/JsonLd";
import { secureWordPressHtmlLinks } from "@/lib/wordpress/html";
import styles from "./WorkshopSingle.module.scss";
import { spaceGrotesk } from "@/app/fonts";
type WorkshopPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

type RenderableWorkshopExampleImage =
  WorkshopSingleData["exampleImages"][number] & {
    height: number;
    width: number;
  };

const getCachedWorkshopBySlug = cache(getWorkshopBySlug);

function getImageNode(image: AcfImage) {
  const node = image?.node;

  if (!node?.sourceUrl) {
    return null;
  }

  return node;
}

function getFeaturedImage(workshop: WorkshopSingleData) {
  return (
    getImageNode(workshop.workshop?.featuredImage ?? null) ??
    getImageNode(workshop.workshop?.workshopImage ?? null) ??
    getImageNode(workshop.featuredImage)
  );
}

function formatDate(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const day = date.getDate();
  const suffix =
    day % 10 === 1 && day % 100 !== 11
      ? "st"
      : day % 10 === 2 && day % 100 !== 12
        ? "nd"
        : day % 10 === 3 && day % 100 !== 13
          ? "rd"
          : "th";
  const month = new Intl.DateTimeFormat("en-US", {
    month: "long",
  }).format(date);

  return `${day}${suffix} of ${month}`;
}

function formatTime(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  const timeMatch = value.match(/^(\d{1,2}):(\d{2})\s*([ap]m)$/i);

  if (timeMatch) {
    const hour = timeMatch[1].padStart(2, "0");
    const minute = timeMatch[2];
    const meridiem = timeMatch[3].toUpperCase();

    return `${hour}:${minute} ${meridiem}`;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function renderRichText(html: string | null | undefined, className: string) {
  if (!html) {
    return null;
  }

  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{
        __html: secureWordPressHtmlLinks(html),
      }}
    />
  );
}

export async function generateMetadata({
  params,
}: WorkshopPageProps): Promise<Metadata> {
  const { slug } = await params;
  const workshop = await getCachedWorkshopBySlug(slug);

  if (!workshop) {
    return {};
  }

  const uri = `/workshop/${slug}/`;
  const seo = await getWordPressSeoByUri(uri);
  const image = getFeaturedImage(workshop);

  return createWordPressMetadata({
    fallbackDescription: workshop.workshop?.aboutEvent || workshop.content,
    fallbackImage: image?.sourceUrl,
    pageTitle: workshop.title,
    path: uri,
    seo,
  });
}

function WorkshopImage({ workshop }: { workshop: WorkshopSingleData }) {
  const image = getFeaturedImage(workshop);
  const width = image?.mediaDetails?.width;
  const height = image?.mediaDetails?.height;

  if (!image?.sourceUrl || !width || !height) {
    return null;
  }

  return (
    <div className={styles.imageFrame}>
      <Image
        alt={image.altText ?? ""}
        className={styles.featuredImage}
        height={height}
        priority
        sizes="(min-width: 992px) 30vw, (min-width: 768px) 50vw, 100vw"
        src={image.sourceUrl}
        width={width}
      />
    </div>
  );
}

function WorkshopDetails({ workshop }: { workshop: WorkshopSingleData }) {
  const workshopFields = workshop.workshop;
  const date = formatDate(workshopFields?.date ?? workshop.date);
  const time = formatTime(workshopFields?.time);
  const location = workshopFields?.location;
}

function WorkshopExampleImages({ workshop }: { workshop: WorkshopSingleData }) {
  const images = workshop.exampleImages.filter(
    (image): image is RenderableWorkshopExampleImage =>
      Boolean(image.sourceUrl && image.width && image.height),
  );

  if (!images.length) {
    return null;
  }

  return (
    <div className={styles.galleryRow}>
      {images.map((image, index) => (
        <div
          className={styles.exampleImages}
          key={`${image.sourceUrl}-${index}`}
        >
          <Image
            alt={image.altText ?? ""}
            className={styles.exampleImage}
            height={image.height}
            sizes="(min-width: 992px) 40vw, 100vw"
            src={image.sourceUrl}
            width={image.width}
          />
        </div>
      ))}
    </div>
  );
}

function WorkshopSingle({ workshop }: { workshop: WorkshopSingleData }) {
  const layoutBlocks = workshop.layoutBlocks?.layoutBlocks ?? [];
  const hasHeroHeading = layoutBlocks.some(
    (block) =>
      block.__typename === "LayoutBlocksLayoutBlocksHeroLayout" &&
      "headline" in block &&
      Boolean(block.headline?.trim()),
  );
  const TitleHeading = hasHeroHeading ? "h2" : "h1";

  return (
    <>
      {layoutBlocks.length ? (
        
          <BlockRenderer
            blocks={layoutBlocks}
            workshops={[]}
            timezone={workshop.wordpressTimezone}
          />
        
      ) : null}

      <article className={styles.wrapper}>
        <section className={styles.left}>
          <div className={styles.profile}>
            <div className={styles.container}>
              <div className={styles.info}>
                <div className={styles.portrait}>
                  <WorkshopImage workshop={workshop} />
                </div>
              </div>

              <section className={styles.statement}>
                {workshop.title ? (
                  <TitleHeading
                    className={styles.title}
                    dangerouslySetInnerHTML={{ __html: workshop.title }}
                  />
                ) : null}
                {renderRichText(
                  workshop.workshop?.aboutEvent,
                  `${styles.statementText} ${spaceGrotesk.className}`,
                )}
              </section>
            </div>
          </div>
        </section>

        <aside className={styles.right}>
          <div className={styles.container}>
            <WorkshopExampleImages workshop={workshop} />
          </div>
        </aside>
      </article>
    </>
  );
}

export default async function WorkshopPage({ params }: WorkshopPageProps) {
  const { slug } = await params;
  const [workshop, footerBottomNavigation] = await Promise.all([
    getCachedWorkshopBySlug(slug),
    getFooterBottomNavigation(),
  ]);

  if (!workshop) {
    notFound();
  }

  const seo = await getWordPressSeoByUri(`/workshop/${slug}/`);

  return (
    <>
      <JsonLd data={seo?.schema ?? null} />
      <main className={styles.workshop} data-page-template="workshop-single">
        <WorkshopSingle workshop={workshop} />
      </main>
      <Footer bottomNavigation={footerBottomNavigation} />
    </>
  );
}
