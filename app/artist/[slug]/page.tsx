import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Footer } from "@/components/layout/Footer/Footer";
import { JsonLd } from "@/components/ui/JsonLd/JsonLd";
import {
  createWordPressMetadata,
  getArtistBySlug,
  getFooterBottomNavigation,
  getWordPressSeoByUri,
  type ArtistProfileData,
  type ArtistSingleData,
} from "@/lib/wordpress";
import { secureWordPressHtmlLinks } from "@/lib/wordpress/html";
import styles from "./ArtistSingle.module.scss";
import { spaceGrotesk } from "@/app/fonts";

type ArtistPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const getCachedArtistBySlug = cache(getArtistBySlug);

export async function generateMetadata({
  params,
}: ArtistPageProps) {
  const { slug } = await params;
  const uri = `/artist/${slug}/`;
  const [artist, seo] = await Promise.all([
    getCachedArtistBySlug(slug),
    getWordPressSeoByUri(uri),
  ]);

  if (!artist) {
    return {};
  }

  return createWordPressMetadata({
    fallbackDescription: artist.artistBio || artist.submission,
    fallbackImage: artist.portrait?.sourceUrl,
    pageTitle: artist.title,
    path: uri,
    seo,
  });
}

type MetaRowProps = {
  label: string;
  value: string | null;
  href?: string | null;
};

function normalizeExternalUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `https://${url}`;
}

function MetaRow({ href, label, value }: MetaRowProps) {
  if (!value) {
    return null;
  }

  return (
    <div className={styles.metaRow}>
      <p className={styles.metaLabel}>{label}:</p>
      <p className={styles.metaValue}>
        {href ? (
          <a
            className={styles.website}
            href={normalizeExternalUrl(href)}
            rel="noopener noreferrer"
            target="_blank"
          >
            {value}
          </a>
        ) : (
          value
        )}
      </p>
    </div>
  );
}

function hasImageDimensions(image: {
  width: number | null;
  height: number | null;
}): image is { width: number; height: number } {
  return Boolean(image.width && image.height);
}

function ArtistMeta({ profile }: { profile: ArtistProfileData }) {
  const hasProfile = Object.values(profile).some(Boolean);

  if (!hasProfile) {
    return null;
  }
}

function RichText({ html }: { html: string | null }) {
  if (!html) {
    return null;
  }

  return (
    <div
      className={styles.richText}
      dangerouslySetInnerHTML={{
        __html: secureWordPressHtmlLinks(html),
      }}
    />
  );
}

function ArtistProfile({ artist }: { artist: ArtistSingleData }) {
  const portrait = artist.portrait;

  return (
    <section className={styles.profilePanel}>
      <div className={`${styles.profileInner} ${spaceGrotesk.className}`}>
        <h1 className={styles.title}>{artist.title}</h1>
        <div className={styles.intro}>
          {portrait && hasImageDimensions(portrait) ? (
            <div className={styles.portraitFrame}>
              <Image
                alt={portrait.altText}
                className={styles.portraitImage}
                height={portrait.height}
                priority
                sizes="(min-width: 992px) 30vw, (min-width: 768px) 50vw, 100vw"
                src={portrait.sourceUrl}
                width={portrait.width}
              />
            </div>
          ) : null}

          <ArtistMeta profile={artist.artistProfile} />
        </div>

        {artist.artistBio ? (
          <section className={styles.statement}>
            <p className={styles.statementLabel}>ABOUT ARTIST:</p>
            <RichText html={artist.artistBio} />
          </section>
        ) : null}

        {artist.submission ? (
          <section className={styles.statement}>
            <p className={styles.statementLabel}>
              SUBMISSION
              {artist.submissionTitle ? `: ${artist.submissionTitle}` : null}
            </p>
            <RichText html={artist.submission} />
          </section>
        ) : null}
      </div>
    </section>
  );
}

function ArtistGallery({ artist }: { artist: ArtistSingleData }) {
  return (
    <aside className={styles.galleryPanel}>
      <div className={styles.galleryInner}>
        {artist.exampleOfWork.length ? (
          artist.exampleOfWork.map((image, index) => {
            if (!hasImageDimensions(image)) {
              return null;
            }

            return (
              <figure
                className={styles.galleryItem}
                key={`${image.sourceUrl}-${index}`}
              >
                {image.caption ? (
                  <figcaption className={styles.caption}>
                    {image.caption}
                  </figcaption>
                ) : null}
                <div className={styles.galleryImageFrame}>
                  <Image
                    alt={image.altText}
                    className={styles.galleryImage}
                    height={image.height}
                    sizes="(min-width: 992px) 40vw, 100vw"
                    src={image.sourceUrl}
                    width={image.width}
                  />
                </div>
              </figure>
            );
          })
        ) : (
          <p className={styles.emptyGallery}>No work images available.</p>
        )}
      </div>
    </aside>
  );
}

export default async function ArtistPage({ params }: ArtistPageProps) {
  const { slug } = await params;
  const uri = `/artist/${slug}/`;
  const [artist, footerBottomNavigation] = await Promise.all([
    getCachedArtistBySlug(slug),
    getFooterBottomNavigation(),
  ]);

  if (!artist) {
    notFound();
  }

  const seo = await getWordPressSeoByUri(uri);

  return (
    <>
      <JsonLd data={seo?.schema ?? null} />
      <main className={styles.artist} data-page-template="artist-single">
        <article className={styles.layout}>
          <ArtistProfile artist={artist} />
          <ArtistGallery artist={artist} />
        </article>
      </main>
      <Footer bottomNavigation={footerBottomNavigation} />
    </>
  );
}
