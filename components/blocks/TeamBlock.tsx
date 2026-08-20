import type { AcfLink, GalleryImageData, TeamBlockData } from "@/lib/wordpress";
import styles from "./TeamBlock.module.scss";

type TeamBlockProps = {
  block: TeamBlockData;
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

function TeamButton({ link }: { link: AcfLink }) {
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

function TeamMember({ member }: { member: GalleryImageData }) {
  const image = member.bild?.node;

  if (!member.author && !member.desc && !image?.sourceUrl) {
    return null;
  }

  return (
    <article className={styles.member}>
      {image?.sourceUrl ? (
        <figure className={styles.figure}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={image.altText || member.author || image.title || ""}
            className={styles.image}
            height={image.mediaDetails?.height ?? undefined}
            src={image.sourceUrl}
            width={image.mediaDetails?.width ?? undefined}
          />
        </figure>
      ) : null}

      {member.author ? (
        <h3
          className={styles.name}
          dangerouslySetInnerHTML={{ __html: member.author }}
        />
      ) : null}

      {member.desc ? (
        <div
          className={styles.role}
          dangerouslySetInnerHTML={{ __html: member.desc }}
        />
      ) : null}
    </article>
  );
}

export function TeamBlock({ block }: TeamBlockProps) {
  const members =
    block.images?.filter(
      (member) =>
        member.author || member.desc || member.bild?.node?.sourceUrl,
    ) ?? [];
  const className = [
    styles.team,
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (!block.headline && !block.text && !block.btn && !members.length) {
    return null;
  }

  return (
    <section className={className}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={styles.intro}>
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

            {block.btn ? <TeamButton link={block.btn} /> : null}
          </div>

          {members.length ? (
            <div className={styles.members}>
              {members.map((member, index) => (
                <TeamMember
                  key={`${member.author || "member"}-${index}`}
                  member={member}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
