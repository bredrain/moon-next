import { Button } from "@/components/ui/Button/Button";
import type { BoardBlockData, BoardImageData } from "@/lib/wordpress/pages";
import styles from "./BoardBlock.module.scss";

type BoardBlockProps = {
  block: BoardBlockData;
};

function BoardMember({ member }: { member: BoardImageData }) {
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
          className={styles.description}
          dangerouslySetInnerHTML={{ __html: member.desc }}
        />
      ) : null}
    </article>
  );
}

export function BoardBlock({ block }: BoardBlockProps) {
  const members =
    block.images?.filter(
      (member) => member.author || member.desc || member.bild?.node?.sourceUrl,
    ) ?? [];

  const className = [
    styles.board,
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
        <div className={styles.content}>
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

          {members.length ? (
            <div className={styles.members}>
              {members.map((member, index) => (
                <BoardMember
                  key={`${member.author || "board-member"}-${index}`}
                  member={member}
                />
              ))}
            </div>
          ) : null}

          {block.btn ? (
            <div className={styles.action}>
              <Button variant="secondary" link={block.btn} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
