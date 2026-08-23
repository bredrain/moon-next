import type { TeamBlockData, TeamImageData } from "@/lib/wordpress/pages";
import styles from "./TeamBlock.module.scss";
import { Button } from "@/components/ui/Button/Button";

type TeamBlockProps = {
  block: TeamBlockData;
};

function TeamMember({ member }: { member: TeamImageData }) {
  const image = member.bild?.node;

  if (!member.author && !member.text && !image?.sourceUrl) {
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
        <h5
          className={styles.name}
          dangerouslySetInnerHTML={{ __html: member.author }}
        />
      ) : null}

      {member.text ? (
        <div
          className={styles.role}
          dangerouslySetInnerHTML={{ __html: member.text }}
        />
      ) : null}
    </article>
  );
}

export function TeamBlock({ block }: TeamBlockProps) {
  const members =
    block.imagesteam?.filter(
      (member) => member.author || member.text || member.bild?.node?.sourceUrl,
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

            {block.btn ? <Button variant="secondary" link={block.btn} /> : null}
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
