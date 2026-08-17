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

type GalleryImage = {
  author?: string | null;
  bild?: ImageField | null;
  desc?: string | null;
};

type GalleryEvent = {
  title?: string | null;
  bild?: ImageField | null;
  link?: LinkField | null;
};

export type GalleryBlockData = {
  __typename: "LayoutBlocksLayoutBlocksGalleryLayout";
  author?: string | null;
  bild1?: ImageField | null;
  bild2?: ImageField | null;
  bild3?: ImageField | null;
  btn?: LinkField | null;
  desc?: string | null;
  eventBtn?: LinkField | null;
  events?: GalleryEvent[] | null;
  headline?: string | null;
  images?: GalleryImage[] | null;
  link2?: LinkField | null;
  link3?: LinkField | null;
  nobottomspacing?: string[] | null;
  status1?: string | null;
  status2?: string | null;
  status3?: string | null;
  subtitle1?: string | null;
  subtitle2?: string | null;
  subtitle3?: string | null;
  text?: string | null;
  type?: string[] | null;
};

type GalleryBlockProps = {
  block: GalleryBlockData;
};

type FeaturedItem = {
  image?: ImageField | null;
  subtitle?: string | null;
  status?: string | null;
  link?: LinkField | null;
};

function GalleryLink({ link }: { link?: LinkField | null }) {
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

function GalleryImage({
  image,
}: {
  image?: ImageField | null;
}) {
  const node = image?.node;

  if (!node?.sourceUrl) {
    return null;
  }

  return <img src={node.sourceUrl} alt={node.altText || ""} />;
}

function FeaturedGalleryItem({ item }: { item: FeaturedItem }) {
  if (
    !item.image?.node?.sourceUrl &&
    !item.subtitle &&
    !item.status &&
    !item.link
  ) {
    return null;
  }

  return (
    <article>
      <GalleryImage image={item.image} />
      {item.subtitle && <h3>{item.subtitle}</h3>}
      {item.status && <p>{item.status}</p>}
      <GalleryLink link={item.link} />
    </article>
  );
}

export function GalleryBlock({ block }: GalleryBlockProps) {
  const featuredItems: FeaturedItem[] = [
    {
      image: block.bild1,
      subtitle: block.subtitle1,
      status: block.status1,
      link: block.btn,
    },
    {
      image: block.bild2,
      subtitle: block.subtitle2,
      status: block.status2,
      link: block.link2,
    },
    {
      image: block.bild3,
      subtitle: block.subtitle3,
      status: block.status3,
      link: block.link3,
    },
  ];

  const images = block.images ?? [];
  const events = block.events ?? [];
  const hasNoBottomSpacing =
    (block.nobottomspacing?.length ?? 0) > 0;

  return (
    <section data-no-bottom-spacing={hasNoBottomSpacing || undefined}>
      {block.headline && <h2>{block.headline}</h2>}
      {block.text && <p>{block.text}</p>}
      {block.desc && <p>{block.desc}</p>}
      {block.author && <p>{block.author}</p>}

      {featuredItems.map((item, index) => (
        <FeaturedGalleryItem key={index} item={item} />
      ))}

      {images.map((image, index) => (
        <article key={index}>
          <GalleryImage image={image.bild} />
          {image.desc && <p>{image.desc}</p>}
          {image.author && <p>{image.author}</p>}
        </article>
      ))}

      {events.map((event, index) => (
        <article key={index}>
          {event.title && <h3>{event.title}</h3>}
          <GalleryImage image={event.bild} />
          <GalleryLink link={event.link} />
        </article>
      ))}

      <GalleryLink link={block.eventBtn} />
    </section>
  );
}
