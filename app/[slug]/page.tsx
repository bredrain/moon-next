import { notFound } from "next/navigation";
import { fetchGraphQL } from "@/lib/wordpress/graphql";
import { GET_PAGE } from "@/lib/wordpress/queries";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function Page({ params }: PageProps) {
  const { slug } = await params;

  const data = await fetchGraphQL(GET_PAGE, {
    id: slug,
    idType: "URI",
  });

  console.log("SLUG:", slug);
  console.log("GRAPHQL DATA:", data);

  const page = data.page;

  if (!page) {
    notFound();
  }

  return (
    <main>
      <h1>{page.title}</h1>

      <p>Slug: {page.slug}</p>

      <p>URI: {page.uri}</p>

      <div
        dangerouslySetInnerHTML={{
          __html: page.content || "",
        }}
      />
    </main>
  );
}