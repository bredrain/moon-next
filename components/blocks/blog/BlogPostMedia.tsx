import type { AcfImage } from "@/lib/wordpress";

type BlogPostMediaProps = {
  image: AcfImage;
  className?: string;
};

export function BlogPostMedia({ image, className }: BlogPostMediaProps) {
  const node = image?.node;

  if (!node?.sourceUrl) {
    return null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      alt={node.altText || node.title || ""}
      className={className}
      height={node.mediaDetails?.height ?? undefined}
      sizes={node.sizes ?? undefined}
      src={node.sourceUrl}
      srcSet={node.srcSet ?? undefined}
      width={node.mediaDetails?.width ?? undefined}
    />
  );
}
