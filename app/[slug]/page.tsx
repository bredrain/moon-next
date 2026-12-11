import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BlockRenderer } from "@/components/blocks";
import { BlogPostRenderer } from "@/components/blocks/blog";
import { Footer } from "@/components/layout/Footer/Footer";
import { GridGallery } from "@/components/layout/GridGallery/GridGallery";
import { JsonLd } from "@/components/ui/JsonLd/JsonLd";
import { ensureSingleH1 } from "@/lib/wordpress/html";
import {
  createWordPressMetadata,
  formatSlugAsUri,
  getBlogPostByUri,
  getFooterBackground,
  getFooterBottomNavigation,
  getLayoutBlocks,
  getWordPressSeoByUri,
  getWordpressPageByUri,
  isBlockPageTemplate,
} from "@/lib/wordpress";

type SlugPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

const getCachedWordpressPageByUri = cache(getWordpressPageByUri);
const getCachedBlogPostByUri = cache(getBlogPostByUri);

export async function generateMetadata({
  params,
}: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const uri = formatSlugAsUri(slug);
  const [page, seo] = await Promise.all([
    getCachedWordpressPageByUri(uri),
    getWordPressSeoByUri(uri),
  ]);

  if (page) {
    return createWordPressMetadata({
      fallbackDescription: page.content,
      fallbackImage: page.featuredImage?.node?.sourceUrl,
      pageTitle: page.title,
      path: uri,
      seo,
    });
  }

  const post = await getCachedBlogPostByUri(uri);

  if (!post) {
    return {};
  }

  return createWordPressMetadata({
    fallbackDescription: post.excerpt || post.content,
    fallbackImage: post.featuredImage?.node?.sourceUrl,
    pageTitle: post.title,
    path: uri,
    seo,
  });
}

export default async function SlugPage({ params }: SlugPageProps) {
  const { slug } = await params;
  const uri = formatSlugAsUri(slug);
  const [page, footerBottomNavigation] = await Promise.all([
    getCachedWordpressPageByUri(uri),
    getFooterBottomNavigation(),
  ]);
  const seo = await getWordPressSeoByUri(uri);

  if (!page) {
    const post = await getCachedBlogPostByUri(uri);

    if (!post) {
      notFound();
    }

    return (
      <>
        <JsonLd data={seo?.schema ?? null} />
        <main data-page-template="blog-post">
          <BlogPostRenderer post={post} />
        </main>
        <Footer bottomNavigation={footerBottomNavigation} />
      </>
    );
  }

  const footerBackground = getFooterBackground(page);

  if (page.template?.__typename === "Template_GalleryPage") {
    return (
      <>
        <JsonLd data={seo?.schema ?? null} />
        <main data-page-template="gallery-page">
          <GridGallery />
        </main>
        <Footer
          bottomNavigation={footerBottomNavigation}
          footerBackground={footerBackground}
        />
      </>
    );
  }

  if (isBlockPageTemplate(page)) {
    const blocks = getLayoutBlocks(page);
    const hasHeroHeading = blocks.some(
      (block) =>
        block.__typename === "LayoutBlocksLayoutBlocksHeroLayout" &&
        "headline" in block &&
        Boolean(block.headline?.trim()),
    );

    return (
      <>
        <JsonLd data={seo?.schema ?? null} />
        <main data-page-template="block-page">
          {!hasHeroHeading && page.title ? <h1>{page.title}</h1> : null}
          <BlockRenderer
            blocks={blocks}
            workshops={page.workshops}
            timezone={page.wordpressTimezone}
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
      <JsonLd data={seo?.schema ?? null} />
      <main data-page-template="regular-page">
        {!/<h1\b/i.test(page.content ?? "") && page.title ? (
          <h1>{page.title}</h1>
        ) : null}
        {page.content ? (
          <div
            dangerouslySetInnerHTML={{
              __html: ensureSingleH1(page.content),
            }}
          />
        ) : null}
      </main>
      <Footer
        bottomNavigation={footerBottomNavigation}
        footerBackground={footerBackground}
      />
    </>
  );
}
