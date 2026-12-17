import type {
  AlumniBlockData,
  AccordionBlockData,
  ArtistsListBlockData,
  BoardBlockData,
  BlogBlockData,
  EventsListBlockData,
  FeaturedProjectsBlockData,
  FormBlockData,
  GalleryBlockData,
  HeroBlockData,
  ImageBlockData,
  InfoBlockData,
  LayoutBlock,
  LayoutBlockData,
  TeamBlockData,
  TimelineBlockData,
  WorkshopData,
} from "@/lib/wordpress";
import { AlumniBlock } from "./AlumniBlock";
import { AccordionBlock } from "./AccordionBlock";
import { ArtistsListBlock } from "./ArtistsListBlock";
import { BoardBlock } from "./BoardBlock";
import { BlogBlock } from "./BlogBlock";
import { EventsListBlock } from "./EventsListBlock";
import { FeaturedProjectsBlock } from "./FeaturedProjectsBlock";
import { GalleryBlock } from "./GalleryBlock";
import { FormBlock } from "./FormBlock";
import { HeroBlock } from "./HeroBlock";
import { ImageBlock } from "./ImageBlock";
import { InfoBlock } from "./InfoBlock";
import { LayoutBlock as LayoutBlockComponent } from "./LayoutBlock";
import { TeamBlock } from "./TeamBlock";
import { TimelineBlock } from "./TimelineBlock";

type BlockRendererProps = {
  blocks: LayoutBlock[];
  workshops: WorkshopData[];
  timezone?: string | null;
  heroHeadingLevel?: "h1" | "h2";
};

function isHeroBlock(block: LayoutBlock): block is HeroBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksHeroLayout" &&
    "headline" in block
  );
}

function isLayoutBlock(block: LayoutBlock): block is LayoutBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksLayoutLayout" &&
    "text" in block
  );
}

function isFeaturedProjectsBlock(
  block: LayoutBlock,
): block is FeaturedProjectsBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksFeaturedProjectsLayout" &&
    "items" in block
  );
}

function isGalleryBlock(block: LayoutBlock): block is GalleryBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksGalleryLayout" &&
    "headline" in block
  );
}

function isImageBlock(block: LayoutBlock): block is ImageBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksImageLayout" &&
    "image" in block
  );
}

function isBoardBlock(block: LayoutBlock): block is BoardBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksBoardLayout" &&
    "imagesBoard" in block
  );
}

function isInfoBlock(block: LayoutBlock): block is InfoBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksInfoblockLayout" &&
    "type" in block
  );
}

function isTimelineBlock(block: LayoutBlock): block is TimelineBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksTimelineLayout" &&
    "timelineEvents" in block
  );
}

function isTeamBlock(block: LayoutBlock): block is TeamBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksTeamLayout" &&
    "imagesteam" in block
  );
}

function isAlumniBlock(block: LayoutBlock): block is AlumniBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksAlumniblockLayout" &&
    "alumnis" in block
  );
}

function isBlogBlock(block: LayoutBlock): block is BlogBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksBlogLayout" && "type" in block
  );
}

function isEventsListBlock(block: LayoutBlock): block is EventsListBlockData {
  return block.__typename === "LayoutBlocksLayoutBlocksEventsListLayout";
}

function isArtistsListBlock(block: LayoutBlock): block is ArtistsListBlockData {
  return block.__typename === "LayoutBlocksLayoutBlocksArtistsListLayout";
}

function isAccordionBlock(block: LayoutBlock): block is AccordionBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksAccordionLayout" &&
    "cards" in block
  );
}

function isFormBlock(block: LayoutBlock): block is FormBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksFormblockLayout" &&
    "shortcode" in block
  );
}

export function BlockRenderer({
  blocks,
  heroHeadingLevel = "h1",
  workshops,
  timezone,
}: BlockRendererProps) {
  const primaryHeroIndex =
    heroHeadingLevel === "h1"
      ? blocks.findIndex(
          (block) =>
            isHeroBlock(block) && Boolean(block.headline?.trim()),
        )
      : -1;

  return (
    <>
      {blocks.map((block, index) => {
        if (isHeroBlock(block)) {
          return (
            <HeroBlock
              block={block}
              key={`${block.__typename}-${index}`}
              headingLevel={
                heroHeadingLevel === "h1" &&
                index !== primaryHeroIndex
                  ? "h2"
                  : heroHeadingLevel
              }
              timezone={timezone}
            />
          );
        }

        if (isLayoutBlock(block)) {
          return (
            <LayoutBlockComponent
              block={block}
              key={`${block.__typename}-${index}`}
              timezone={timezone}
            />
          );
        }

        if (isFeaturedProjectsBlock(block)) {
          return (
            <FeaturedProjectsBlock
              block={block}
              key={`${block.__typename}-${index}`}
            />
          );
        }

        if (isGalleryBlock(block)) {
          return (
            <GalleryBlock
              block={block}
              workshops={workshops}
              key={`${block.__typename}-${index}`}
            />
          );
        }

        if (isImageBlock(block)) {
          return (
            <ImageBlock block={block} key={`${block.__typename}-${index}`} />
          );
        }

        if (isInfoBlock(block)) {
          return (
            <InfoBlock block={block} key={`${block.__typename}-${index}`} />
          );
        }

        if (isBoardBlock(block)) {
          return (
            <BoardBlock block={block} key={`${block.__typename}-${index}`} />
          );
        }

        if (isTimelineBlock(block)) {
          return (
            <TimelineBlock block={block} key={`${block.__typename}-${index}`} />
          );
        }

        if (isTeamBlock(block)) {
          return (
            <TeamBlock block={block} key={`${block.__typename}-${index}`} />
          );
        }

        if (isAlumniBlock(block)) {
          return (
            <AlumniBlock block={block} key={`${block.__typename}-${index}`} />
          );
        }

        if (isBlogBlock(block)) {
          return (
            <BlogBlock block={block} key={`${block.__typename}-${index}`} />
          );
        }

        if (isEventsListBlock(block)) {
          return (
            <EventsListBlock
              block={block}
              key={`${block.__typename}-${index}`}
            />
          );
        }

        if (isArtistsListBlock(block)) {
          return (
            <ArtistsListBlock
              block={block}
              key={`${block.__typename}-${index}`}
            />
          );
        }

        if (isAccordionBlock(block)) {
          return (
            <AccordionBlock
              block={block}
              key={`${block.__typename}-${index}`}
            />
          );
        }

        if (isFormBlock(block)) {
          return (
            <FormBlock
              block={block}
              cf7Form={block.cf7Form}
              key={`${block.__typename}-${index}`}
            />
          );
        }

        return null;
      })}
    </>
  );
}
