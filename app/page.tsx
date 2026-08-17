import { notFound } from "next/navigation";
import { getWordpressFrontPage, isBlockPageTemplate } from "@/lib/wordpress";

export default async function Home() {
  const page = await getWordpressFrontPage();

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
