import type { HeroBlockData, LayoutBlock } from "@/lib/wordpress";
import { HeroBlock } from "./HeroBlock";

type BlockRendererProps = {
  blocks: LayoutBlock[];
};

function isHeroBlock(block: LayoutBlock): block is HeroBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksHeroLayout" &&
    "headline" in block
  );
}

export function BlockRenderer({ blocks }: BlockRendererProps) {
  return (
    <>
      {blocks.map((block, index) => {
        if (isHeroBlock(block)) {
          return <HeroBlock block={block} key={`${block.__typename}-${index}`} />;
        }

        return null;
      })}
    </>
  );
}
