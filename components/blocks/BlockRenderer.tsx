import type {
  GalleryBlockData,
  HeroBlockData,
  LayoutBlock,
  LayoutBlockData,
} from "@/lib/wordpress";
import { GalleryBlock } from "./GalleryBlock";
import { HeroBlock } from "./HeroBlock";
import { LayoutBlock as LayoutBlockComponent } from "./LayoutBlock";

type BlockRendererProps = {
  blocks: LayoutBlock[];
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

function isGalleryBlock(block: LayoutBlock): block is GalleryBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksGalleryLayout" &&
    "headline" in block
  );
}

export function BlockRenderer({ blocks }: BlockRendererProps) {
  return (
    <>
      {blocks.map((block, index) => {
        if (isHeroBlock(block)) {
          return (
            <HeroBlock block={block} key={`${block.__typename}-${index}`} />
          );
        }

        if (isLayoutBlock(block)) {
          return (
            <LayoutBlockComponent
              block={block}
              key={`${block.__typename}-${index}`}
            />
          );
        }

        if (isGalleryBlock(block)) {
          return (
            <GalleryBlock block={block} key={`${block.__typename}-${index}`} />
          );
        }

        return null;
      })}
    </>
  );
}
