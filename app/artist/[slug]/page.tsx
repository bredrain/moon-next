import Image from "next/image";
import Link from "next/link";
import { ArtistGallery, ArtistMissions } from "@/components/blocks/ArtistsList";
import { FormBlock } from "@/components/blocks/FormBlock";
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

type ArtistPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const getCachedArtistBySlug = cache(getArtistBySlug);

export async function generateMetadata({ params }: ArtistPageProps) {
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
  if (!value) return null;
  return (
    <div className={href ? styles["ap-meta__site-col"] : undefined}>
      {href ? (
        <a
          className={styles["ap-site"]}
          href={normalizeExternalUrl(href)}
          rel="noopener noreferrer"
          target="_blank"
        >
          {value}
        </a>
      ) : (
        <>
          <span className={styles["ap-meta__label"]}>{label}</span>
          <span className={styles["ap-meta__value"]}>{value}</span>
        </>
      )}
    </div>
  );
}

function ArtistMeta({ profile }: { profile: ArtistProfileData }) {
  if (!profile.nationality && !profile.basedIn && !profile.website) return null;
  return (
    <div className={styles["ap-meta"]}>
      <MetaRow label="Nationality" value={profile.nationality} />
      <MetaRow label="Based in" value={profile.basedIn} />
      <MetaRow
        label="Website"
        value={
          profile.website
            ?.replace(/^https?:\/\/(www\.)?/i, "")
            .replace(/\/$/, "") ?? null
        }
        href={profile.website}
      />
    </div>
  );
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
  const name = artist.artistProfile.name || artist.title;
  return (
    <section className={styles["ap-profile"]} aria-labelledby="artist-name">
      <div className={styles.container}>
        <Link className={styles["ap-back"]} href="/artists/">
          All artists
        </Link>
        <div className={styles["ap-bar"]}>
          <h2 className={styles["ap-bar__title"]}>Artist profile</h2>
          <span className={styles["ap-bar__meta"]}>Moon Gallery artists</span>
        </div>
        <div className={styles["ap-profile-inner"]}>
          <h1 className={styles["ap-name"]} id="artist-name">
            {name}
          </h1>
          {portrait ? (
            <div className={styles["ap-portrait"]}>
              <Image
                alt={portrait.altText || name}
                fill
                priority
                sizes="(min-width: 768px) 30vw, 100vw"
                src={portrait.sourceUrl}
              />
            </div>
          ) : null}
          <div className={styles["ap-profile-right"]}>
            <div className={styles["ap-bio"]}>
              <RichText html={artist.artistBio} />
            </div>
            <ArtistMeta profile={artist.artistProfile} />
          </div>
        </div>
      </div>
    </section>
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
          {artist.submissionTitle ||
          artist.submission ||
          artist.exampleOfWork.length ? (
            <section
              className={styles["ap-middle"]}
              aria-label="Moon Gallery submission"
            >
              <div className={styles.container}>
                <div
                  className={`${styles["ap-bar"]} ${styles["ap-bar-second"]}`}
                >
                  <h2 className={styles["ap-bar__title"]}>
                    Moon Gallery submission
                  </h2>
                  <span className={styles["ap-bar__meta"]}>
                    {artist.artistProfile.name || artist.title}
                  </span>
                </div>
                {artist.submissionTitle ? (
                  <h2 className={styles["ap-title"]}>
                    {artist.submissionTitle}
                  </h2>
                ) : null}
                <div className={styles["ap-middle-inner"]}>
                  <ArtistGallery artist={artist} key={artist.uri} />
                  <div className={styles["ap-text"]}>
                    <RichText html={artist.submission} />
                  </div>
                </div>
              </div>
            </section>
          ) : null}
          <ArtistMissions artist={artist} key={artist.uri} />
          <div
            className={`${styles.contact} ${artist.missionsAndExhibitions.length ? styles.contactAfterMissions : ""}`}
          >
            <FormBlock
              block={{
                __typename: "LayoutBlocksLayoutBlocksFormblockLayout",
                id: "artist-contact",
                mode: ["darkmode"],
                nestedColorMode: null,
                nobottomspacing: null,
                shortcode: '[contact-form-7 id="fc4eee5" title="General"]',
                title: artist.contact.title,
                text: artist.contact.text,
              }}
            />
          </div>
        </article>
      </main>
      <Footer
        bottomNavigation={footerBottomNavigation}
        footerBackground="darkmode"
      />
    </>
  );
}
