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

export type HeroBlockData = {
  __typename: "LayoutBlocksLayoutBlocksHeroLayout";
  headline?: string | null;
  bild?: ImageField | null;
  button1?: LinkField | null;
  button2?: LinkField | null;
};

type HeroBlockProps = {
  block: HeroBlockData;
};

function HeroButton({ button }: { button?: LinkField | null }) {
  if (!button?.url || !button.title) {
    return null;
  }

  const isBlank = button.target === "_blank";

  return (
    <a
      href={button.url}
      target={button.target || undefined}
      rel={isBlank ? "noopener noreferrer" : undefined}
    >
      {button.title}
    </a>
  );
}

export function HeroBlock({ block }: HeroBlockProps) {
  const image = block.bild?.node;

  return (
    <section>
     {block.headline && (
  <h2 dangerouslySetInnerHTML={{ __html: block.headline }} />
)}

      {image?.sourceUrl && (
        <img src={image.sourceUrl} alt={image.altText || ""} />
      )}

      <HeroButton button={block.button1} />
      <HeroButton button={block.button2} />
    </section>
  );
}
