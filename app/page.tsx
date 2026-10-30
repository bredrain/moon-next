import { notFound } from "next/navigation";
import { BlockRenderer } from "@/components/blocks";
import { Footer } from "@/components/layout/Footer/Footer";
import {
  getFooterBackground,
  getFooterBottomNavigation,
  getLayoutBlocks,
  getWordpressFrontPage,
  isBlockPageTemplate,
} from "@/lib/wordpress";

export default async function Home() {
  const [page, footerBottomNavigation] = await Promise.all([
    getWordpressFrontPage(),
    getFooterBottomNavigation(),
  ]);

  if (!page) {
    notFound();
  }

  const footerBackground = getFooterBackground(page);

  if (isBlockPageTemplate(page)) {
    return (
      <>
        <main data-page-template="block-page">
          <BlockRenderer
            blocks={getLayoutBlocks(page)}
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
