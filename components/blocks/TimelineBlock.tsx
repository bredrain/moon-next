type LinkField = {
  title?: string | null;
  url?: string | null;
  target?: string | null;
};

type ImageField = {
  node?: {
    sourceUrl?: string | null;
    altText?: string | null;
  } | null;
};

type TimelineEvent = {
  title?: string | null;
  bild?: ImageField | null;
  link?: LinkField | null;
};

export type TimelineBlockData = {
  __typename: "LayoutBlocksLayoutBlocksTimelineLayout";
  events?: TimelineEvent[] | null;
  nobottomspacing?: string[] | null;
};

type TimelineBlockProps = {
  block: TimelineBlockData;
};

function TimelineLink({ link }: { link?: LinkField | null }) {
  if (!link?.url || !link.title) {
    return null;
  }

  const isBlank = link.target === "_blank";

  return (
    <a
      href={link.url}
      target={link.target || undefined}
      rel={isBlank ? "noopener noreferrer" : undefined}
    >
      {link.title}
    </a>
  );
}

export function TimelineBlock({ block }: TimelineBlockProps) {
  const events = block.events ?? [];

  return (
    <section>
      {events.map((event, index) => {
        const image = event.bild?.node;

        return (
          <article key={index}>
            {event.title && <h2>{event.title}</h2>}

            {image?.sourceUrl && (
              <img
                src={image.sourceUrl}
                alt={image.altText || ""}
              />
            )}

            <TimelineLink link={event.link} />
          </article>
        );
      })}
    </section>
  );
}
