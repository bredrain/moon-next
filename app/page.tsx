import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BlockRenderer } from "@/components/blocks";
import { Footer } from "@/components/layout/Footer/Footer";
import { JsonLd } from "@/components/ui/JsonLd/JsonLd";
import { ensureSingleH1 } from "@/lib/wordpress/html";
import {
  createWordPressMetadata,
  getFooterBackground,
  getFooterBottomNavigation,
  getLayoutBlocks,
  getWordPressSeoByUri,
  getWordpressFrontPage,
  isBlockPageTemplate,
} from "@/lib/wordpress";

const getCachedFrontPage = cache(getWordpressFrontPage);

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCachedFrontPage();

  if (!page) {
    return {};
  }

  const seo = await getWordPressSeoByUri(page.uri ?? "/");

  return createWordPressMetadata({
    fallbackDescription: page.content,
    fallbackImage: page.featuredImage?.node?.sourceUrl,
    pageTitle: page.title,
    path: page.uri ?? "/",
    seo,
  });
}

export default async function Home() {
  const [page, footerBottomNavigation] = await Promise.all([
    getCachedFrontPage(),
    getFooterBottomNavigation(),
  ]);

  if (!page) {
    notFound();
  }

  const footerBackground = getFooterBackground(page);
  const blocks = getLayoutBlocks(page);
  const seo = await getWordPressSeoByUri(page.uri ?? "/");

  if (isBlockPageTemplate(page)) {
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
