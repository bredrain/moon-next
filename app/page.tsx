import { fetchGraphQL } from "@/lib/wordpress/graphql";
import { GET_FRONT_PAGE } from "@/lib/wordpress/queries";

export default async function HomePage() {
  const data = await fetchGraphQL(GET_FRONT_PAGE);

  const page = data.page;

  if (!page) {
    return <h1>Front page not found</h1>;
  }

  const blocks = page.template?.layoutBlocks?.layoutBlocks ?? [];

  return (
    <main>
      <h1>{page.title}</h1>

      {blocks.map((block: any, index: number) => {
        if (
          block.__typename ===
          "LayoutBlocksLayoutBlocksHeroLayout"
        ) {
          return (
            <section key={index}>
              <h2>{block.headline}</h2>

              {block.bild?.node?.sourceUrl && (
                <img
                  src={block.bild.node.sourceUrl}
                  alt={block.bild.node.altText || ""}
                />
              )}

              {block.button1 && (
                <a href={block.button1.url}>
                  {block.button1.title}
                </a>
              )}
            </section>
          );
        }

        return (
          <div key={index}>
            Block: {block.__typename}
          </div>
        );
      })}
    </main>
  );
}