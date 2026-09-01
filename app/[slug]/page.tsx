import { notFound } from "next/navigation";
import { BlockRenderer } from "@/components/blocks";
import { BlogPostRenderer } from "@/components/blocks/blog";
import {
  formatSlugAsUri,
  getBlogPostByUri,
  getLayoutBlocks,
  getWordpressPageByUri,
  isBlockPageTemplate,
} from "@/lib/wordpress";

type SlugPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function SlugPage({ params }: SlugPageProps) {
  const { slug } = await params;
  const uri = formatSlugAsUri(slug);
  const page = await getWordpressPageByUri(uri);

  if (!page) {
    const post = await getBlogPostByUri(uri);

    if (!post) {
      notFound();
    }

    return (
      <main data-page-template="blog-post">
        <BlogPostRenderer post={post} />
      </main>
    );
  }

  if (isBlockPageTemplate(page)) {
    return (
      <main data-page-template="block-page">
        <BlockRenderer
          blocks={getLayoutBlocks(page)}
          workshops={page.workshops}
        />
      </main>
    );
  }

  return (
    <main data-page-template="regular-page">
      <h1>{page.title}</h1>
      {page.content ? (
        <div dangerouslySetInnerHTML={{ __html: page.content }} />
      ) : null}
    </main>
  );
}
