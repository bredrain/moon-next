import { notFound } from "next/navigation";
import { BlockRenderer } from "@/components/blocks";
import { BlogPostRenderer } from "@/components/blocks/blog";
import { Footer } from "@/components/layout/Footer/Footer";
import {
  formatSlugAsUri,
  getBlogPostByUri,
  getFooterBackground,
  getFooterBottomNavigation,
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
  const [page, footerBottomNavigation] = await Promise.all([
    getWordpressPageByUri(uri),
    getFooterBottomNavigation(),
  ]);

  if (!page) {
    const post = await getBlogPostByUri(uri);

    if (!post) {
      notFound();
    }

    return (
      <>
        <main data-page-template="blog-post">
          <BlogPostRenderer post={post} />
        </main>
        <Footer bottomNavigation={footerBottomNavigation} />
      </>
    );
  }

  const footerBackground = getFooterBackground(page);

  if (isBlockPageTemplate(page)) {
    console.log(
    "TEMPLATE:",
    JSON.stringify(page.template, null, 2)
);
    return (
      <>
        <main data-page-template="block-page">
          <BlockRenderer
            blocks={getLayoutBlocks(page)}
            workshops={page.workshops}
          />
        </main>
        <Footer
          bottomNavigation={footerBottomNavigation}
          footerBackground={footerBackground}
        />
      </>
    );
  }

  return (
    <>
      <main data-page-template="regular-page">
        <h1>{page.title}</h1>
        {page.content ? (
          <div dangerouslySetInnerHTML={{ __html: page.content }} />
        ) : null}
      </main>
      <Footer
        bottomNavigation={footerBottomNavigation}
        footerBackground={footerBackground}
      />
    </>
  );
}
