import type { HeroBlockData, LayoutBlock, LayoutBlockData } from "@/lib/wordpress";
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

export function BlockRenderer({ blocks }: BlockRendererProps) {
  return (
    <>
      {blocks.map((block, index) => {
        if (isHeroBlock(block)) {
          return <HeroBlock block={block} key={`${block.__typename}-${index}`} />;
        }

        if (isLayoutBlock(block)) {
          return (
            <LayoutBlockComponent
              block={block}
              key={`${block.__typename}-${index}`}
            />
          );
        }

        return null;
      })}
    </>
  );
}
