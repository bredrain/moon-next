"use client";

import { useId, useState } from "react";
import type { AccordionBlockData, AccordionCardData } from "@/lib/wordpress";
import styles from "./AccordionBlock.module.scss";

type AccordionBlockProps = {
  block: AccordionBlockData;
};

function hasOption(options: string[] | null, value: string): boolean {
  return (
    options?.some((option) => option.toLowerCase().includes(value)) ?? false
  );
}

function getSectionClass(sectionClass: string | null): string {
  const normalized = sectionClass?.toLowerCase() ?? "";

  if (normalized.includes("light")) {
    return styles.light;
  }

  return styles.dark;
}

function getCardId(card: AccordionCardData, index: number): string {
  return card.collapsenumber || String(index + 1);
}

function hasContent(card: AccordionCardData): boolean {
  return Boolean(
    card.text ||
      card.image?.node?.sourceUrl ||
      card.items?.some((item) => item.title || item.text),
  );
}

export function AccordionBlock({ block }: AccordionBlockProps) {
  const reactId = useId();
  const cards =
    block.cards?.filter((card) => card.title || hasContent(card)) ?? [];
  const firstContentIndex = cards.findIndex(hasContent);
  const [openIndex, setOpenIndex] = useState<number | null>(
    firstContentIndex >= 0 ? firstContentIndex : null,
  );

  if (!cards.length) {
    return null;
  }

  const className = [
    styles.accordion,
    getSectionClass(block.sectionClass),
    hasOption(block.type, "without lines") ? styles.withoutLines : "",
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      className={className}
      data-section-class={block.sectionClass || undefined}
      data-type={block.type?.join(" ") || undefined}
    >
      <div className={styles.inner}>
        <div className={styles.list}>
          {cards.map((card, index) => {
            const isOpen = openIndex === index;
            const cardKey = getCardId(card, index);
            const buttonId = `${reactId}-accordion-button-${cardKey}`;
            const panelId = `${reactId}-accordion-panel-${cardKey}`;
            const image = card.image?.node;
            const contentClassName = [
              styles.content,
              image?.sourceUrl ? "" : styles.noImage,
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <article className={styles.item} key={`${cardKey}-${index}`}>
                <h2 className={styles.heading}>
                  <button
                    aria-controls={panelId}
                    aria-expanded={isOpen}
                    className={styles.trigger}
                    id={buttonId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    type="button"
                  >
                    <span
                      className={styles.title}
                      dangerouslySetInnerHTML={{ __html: card.title || "" }}
                    />
                    <span aria-hidden="true" className={styles.icon}>
                      {isOpen ? "-" : "+"}
                    </span>
                  </button>
                </h2>

                <div
                  aria-labelledby={buttonId}
                  className={styles.panel}
                  hidden={!isOpen}
                  id={panelId}
                  role="region"
                >
                  <div className={contentClassName}>
                    {image?.sourceUrl ? (
                      <figure className={styles.figure}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          alt={image.altText || ""}
                          className={styles.image}
                          height={image.mediaDetails?.height ?? undefined}
                          src={image.sourceUrl}
                          width={image.mediaDetails?.width ?? undefined}
                        />
                      </figure>
                    ) : null}

                    <div className={styles.copy}>
                      {card.text ? (
                        <div
                          className={styles.text}
                          dangerouslySetInnerHTML={{ __html: card.text }}
                        />
                      ) : null}

                      {card.items?.length ? (
                        <ul className={styles.items}>
                          {card.items.map((item, itemIndex) => (
                            <li key={`${item.title || "item"}-${itemIndex}`}>
                              {item.title ? (
                                <strong>{item.title}</strong>
                              ) : null}
                              {item.text ? (
                                <span
                                  dangerouslySetInnerHTML={{
                                    __html: item.text,
                                  }}
                                />
                              ) : null}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
