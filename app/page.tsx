import { fetchGraphQL } from "@/lib/wordpress/graphql";
import { GET_FRONT_PAGE } from "@/lib/wordpress/queries";
import {
  HeroBlock,
  type HeroBlockData,
} from "@/components/blocks/HeroBlock";
import {
  TimelineBlock,
  type TimelineBlockData,
} from "@/components/blocks/TimelineBlock";
import {
  GalleryBlock,
  type GalleryBlockData,
} from "@/components/blocks/GalleryBlock";

type FrontPageBlock =
  | HeroBlockData
  | TimelineBlockData
  | GalleryBlockData
  | {
      __typename: string;
    };

function isHeroBlock(
  block: FrontPageBlock
): block is HeroBlockData {
  return (
    block.__typename ===
    "LayoutBlocksLayoutBlocksHeroLayout"
  );
}

function isTimelineBlock(
  block: FrontPageBlock
): block is TimelineBlockData {
  return (
    block.__typename ===
    "LayoutBlocksLayoutBlocksTimelineLayout"
  );
}

function isGalleryBlock(
  block: FrontPageBlock
): block is GalleryBlockData {
  return (
    block.__typename ===
    "LayoutBlocksLayoutBlocksGalleryLayout"
  );
}

export default async function HomePage() {
  const data = await fetchGraphQL(GET_FRONT_PAGE);

  const page = data.page;

  if (!page) {
    return <h1>Front page not found</h1>;
  }

  const blocks = (page.template?.layoutBlocks?.layoutBlocks ??
    []) as FrontPageBlock[];

  return (
    <main>
      <h1>{page.title}</h1>

      {blocks.map((block, index) => {
        if (isHeroBlock(block)) {
          return (
            <HeroBlock
              key={index}
              block={block}
            />
          );
        }

        if (isTimelineBlock(block)) {
          return (
            <TimelineBlock
              key={index}
              block={block}
            />
          );
        }

        if (isGalleryBlock(block)) {
          return (
            <GalleryBlock
              key={index}
              block={block}
            />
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
