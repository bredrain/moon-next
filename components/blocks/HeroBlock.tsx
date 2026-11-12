import Image from "next/image";
import type { AcfLink, HeroBlockData } from "@/lib/wordpress";
import styles from "./HeroBlock.module.scss";
import { Button } from "@/components/ui/Button/Button";
import { Heading } from "@/components/ui/Heading/Heading";
import { AddToCalendar } from "@/components/ui/AddToCalendar/AddToCalendar";
type HeroBlockProps = {
  block: HeroBlockData;
  headingLevel?: "h1" | "h2";
  timezone?: string | null;
};

export function HeroBlock({
  block,
  headingLevel = "h1",
  timezone,
}: HeroBlockProps) {
 
  const image = block.bild?.node;
  const buttons = [block.button1, block.button2].filter(
    (button): button is AcfLink => Boolean(button?.url && button.title),
  );
  const className = [
    styles.hero,
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");
  const imageWidth = image?.mediaDetails?.width ?? 2500;
  const imageHeight = image?.mediaDetails?.height ?? 1406;

  return (
    <section className={className}>
      <div className={styles.content}>
        <div className={styles.inner}>
          {block.headline ? (
            <Heading
              as={headingLevel}
              className={styles.headline}
              variant="hero"
              dangerouslySetInnerHTML={{ __html: block.headline }}
            />
          ) : null}

          {buttons.length ? (
            <div className={styles.actions}>
              {buttons.map((button) => (
                <Button
                  variant="primary"
                  key={`${button.title}-${button.url}`}
                  link={button}
                />
              ))}
            </div>
          ) : null}
          {block.showAddToCalendar ? (
            <AddToCalendar
              event={{
                title: block.eventTitle,
                start: block.startDateTime,
                end: block.endDateTime,
                description: block.description,
                location: block.location,
                url: block.eventUrl,
              }}
              timezone={timezone}
            />
          ) : null}
        </div>
      </div>

      {image?.sourceUrl ? (
        <div className={styles.imagewrap}>
          <Image
            alt={image.altText ?? ""}
            className={styles.image}
            height={imageHeight}
            priority
            sizes="100vw"
            src={image.sourceUrl}
            width={imageWidth}
          />
        </div>
      ) : null}
    </section>
  );
}
