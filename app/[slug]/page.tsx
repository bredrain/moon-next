import { notFound } from "next/navigation";
import {
  formatSlugAsUri,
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
  const page = await getWordpressPageByUri(formatSlugAsUri(slug));

  if (!page) {
    notFound();
  }

  if (isBlockPageTemplate(page)) {
    return (
      <main data-page-template="block-page">
        <h1>{page.title}</h1>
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
