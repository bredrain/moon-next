import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { cache } from "react";
import { FormBlock } from "@/components/blocks/FormBlock";
import { Footer } from "@/components/layout/Footer/Footer";
import {
  getFooterBottomNavigation,
  getOpenCallBySlug,
  type OpenCallImageData,
  type OpenCallInlineImageData,
  type OpenCallSingleData,
} from "@/lib/wordpress";
import styles from "./OpenCallSingle.module.scss";
import { spaceGrotesk } from "@/app/fonts";
type OpenCallPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

type RenderableImage = OpenCallImageData & {
  height: number;
  width: number;
};

const getCachedOpenCallBySlug = cache(getOpenCallBySlug);

function stripHtml(value: string | null | undefined): string | null {
  return (
    value
      ?.replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim() || null
  );
}

function isRenderableImage(
  image: OpenCallImageData | null,
): image is RenderableImage {
  return Boolean(image?.sourceUrl && image.width && image.height);
}

function isContactForm7(value: string | null): boolean {
  return Boolean(value?.includes("[contact-form-7"));
}

function renderRichText(
  html: string | null | undefined,
  className: string,
  images: OpenCallInlineImageData[] = [],
) {
  if (!html) {
    return null;
  }

  const parts: ReactNode[] = [];
  let remainingHtml = html;

  images.forEach((image, index) => {
    const [before, after] = remainingHtml.split(image.originalTag);

    if (before) {
      parts.push(
        <span
          dangerouslySetInnerHTML={{ __html: before }}
          key={`html-${index}`}
        />,
      );
    }

    if (isRenderableImage(image)) {
      parts.push(
        <Image
          alt={image.altText}
          className={styles.inlineImage}
          height={image.height}
          key={`${image.sourceUrl}-${index}`}
          sizes="(min-width: 992px) 40vw, 100vw"
          src={image.sourceUrl}
          width={image.width}
        />,
      );
    }

    remainingHtml = after ?? "";
  });

  if (remainingHtml) {
    parts.push(
      <span
        dangerouslySetInnerHTML={{ __html: remainingHtml }}
        key="html-rest"
      />,
    );
  }

  return <div className={className}>{parts}</div>;
}

export async function generateMetadata({
  params,
}: OpenCallPageProps): Promise<Metadata> {
  const { slug } = await params;
  const openCall = await getCachedOpenCallBySlug(slug);

  if (!openCall) {
    return {};
  }

  const description = stripHtml(openCall.callGuideline ?? openCall.contactForm);

  return {
    title: openCall.title || "Open Call",
    description: description ?? undefined,
    openGraph: {
      title: openCall.title || undefined,
      description: description ?? undefined,
      images: openCall.featuredImage?.sourceUrl
        ? [{ url: openCall.featuredImage.sourceUrl }]
        : undefined,
    },
  };
}
function EPortrait({ openCall }: { openCall: OpenCallSingleData }) {
  const image = openCall.featuredImage;

  if (!image?.sourceUrl) {
    return null;
  }

  return (
    <Image
      alt={image.altText || openCall.title}
      className={styles.ePortraitImage}
      height={image.height ?? 800}
      priority
      sizes="(min-width: 992px) 30vw, (min-width: 768px) 50vw, 100vw"
      src={image.sourceUrl}
      width={image.width ?? 1200}
    />
  );
}

function OpenCallForm({ openCall }: { openCall: OpenCallSingleData }) {
  if (!openCall.contactForm) {
    return null;
  }

  if (isContactForm7(openCall.contactForm)) {
    return (
      <div className={styles.formBlock}>
        <FormBlock
          block={{
            __typename: "LayoutBlocksLayoutBlocksFormblockLayout",
            id: `open-call-${openCall.slug}-form`,
            mode: ["lightmode"],
            nestedColorMode: null,
            nobottomspacing: null,
            shortcode: openCall.contactForm,
            text: null,
            title: null,
          }}
        />
      </div>
    );
  }

  return renderRichText(
    openCall.contactForm,
    styles.contactFormContent,
    openCall.contactFormImages,
  );
}

function OpenCallSingle({ openCall }: { openCall: OpenCallSingleData }) {
  return (
    <article className={styles.wrapper}>
      <section className={styles.left}>
        <div className={styles.profile}>
          <div className={styles.container}>
            <div className={styles.info}>
              <div className={styles.ePortrait}>
                <EPortrait openCall={openCall} />
              </div>

              <div className={styles.meta}>
                <h3
                  className={`${styles.title} ${spaceGrotesk.className}`}

                  dangerouslySetInnerHTML={{ __html: openCall.title }}
                />

                {openCall.timeFrame ? (
                  <p className={`${styles.date} ${spaceGrotesk.className}`}>
                    WHEN:&nbsp;&nbsp;&nbsp;&nbsp;
                    <span>{openCall.timeFrame}</span>
                  </p>
                ) : null}

                {openCall.facebookUrl ? (
                  <p className={styles.rsvp}>
                    <a
                      href={openCall.facebookUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      JOIN US ON FACEBOOK
                    </a>
                  </p>
                ) : null}
              </div>

              <div className={styles.guidelineRow}>
                {renderRichText(
                  openCall.callGuideline,
                  `${styles.statement} ${spaceGrotesk.className}`,
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <aside className={styles.right}>
        <div className={styles.container}>
          <div className={styles.form}>
            <h2 className={`${styles.formTitle} ${spaceGrotesk.className}`}>
              APPLICATION FORM
            </h2>

            {openCall.downloadLink ? (
              <a
                className={styles.downloadLink}
                href={openCall.downloadLink}
                rel="noreferrer"
                target="_blank"
              >
                DOWNLOAD FORM HERE
              </a>
            ) : null}

            <div className={styles.contactForm}>
              <OpenCallForm openCall={openCall} />
            </div>
          </div>
        </div>
      </aside>
    </article>
  );
}

export default async function OpenCallPage({ params }: OpenCallPageProps) {
  const { slug } = await params;
  const [openCall, footerBottomNavigation] = await Promise.all([
    getCachedOpenCallBySlug(slug),
    getFooterBottomNavigation(),
  ]);

  if (!openCall) {
    notFound();
  }

  return (
    <>
      <main className={styles.openCall} data-page-template="open-call-single">
        <OpenCallSingle openCall={openCall} />
      </main>
      <Footer bottomNavigation={footerBottomNavigation} />
    </>
  );
}
