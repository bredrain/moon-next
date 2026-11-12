import type { BlogPostDetailData, BlogTemplateLayout } from "@/lib/wordpress";
import { BlogHero } from "./BlogHero";
import { BlogImage } from "./BlogImage";
import { BlogLayout } from "./BlogLayout";
import { BlogQuote } from "./BlogQuote";
import { BlogSlider } from "./BlogSlider";
import styles from "./BlogPostRenderer.module.scss";
import { ensureSingleH1 } from "@/lib/wordpress/html";

type BlogPostRendererProps = {
  post: BlogPostDetailData;
};

function renderBlogTemplateBlock(
  block: BlogTemplateLayout,
  index: number,
  post: BlogPostDetailData,
  headingLevel: "h1" | "h2",
) {
  switch (block.__typename) {
    case "BlogTemplateBlogTemplateBlogHeroLayout":
      return (
        <BlogHero
          block={block}
          headingLevel={headingLevel}
          key={`${block.__typename}-${index}`}
          post={post}
        />
      );
    case "BlogTemplateBlogTemplateBlogLayoutLayout":
      return <BlogLayout block={block} key={`${block.__typename}-${index}`} />;
    case "BlogTemplateBlogTemplateBlogImageLayout":
      return <BlogImage block={block} key={`${block.__typename}-${index}`} />;
    case "BlogTemplateBlogTemplateBlogQuoteLayout":
      return <BlogQuote block={block} key={`${block.__typename}-${index}`} />;
    case "BlogTemplateBlogTemplateBlogSliderLayout":
      return <BlogSlider block={block} key={`${block.__typename}-${index}`} />;
    default:
      return null;
  }
}

export function BlogPostRenderer({ post }: BlogPostRendererProps) {
  const blocks = post.blogTemplate?.blogTemplate ?? [];
  const hasHeroHeading = blocks.some(
    (block) =>
      block.__typename === "BlogTemplateBlogTemplateBlogHeroLayout" &&
      Boolean(block.title?.trim()),
  );
  const primaryHeroIndex = blocks.findIndex(
    (block) =>
      block.__typename === "BlogTemplateBlogTemplateBlogHeroLayout" &&
      Boolean(block.title?.trim()),
  );
  const contentHasHeading = /<h1\b/i.test(post.content ?? "");

  return (
    <article className={styles.post} data-post-id={post.databaseId}>
      {blocks.length ? (
        <>
          {!hasHeroHeading && post.title ? (
            <section className={styles.fallback}>
              <div className={styles.inner}>
                <h1
                  className={styles.title}
                  dangerouslySetInnerHTML={{ __html: post.title }}
                />
              </div>
            </section>
          ) : null}
          {blocks.map((block, index) =>
            renderBlogTemplateBlock(
              block,
              index,
              post,
              index === primaryHeroIndex ? "h1" : "h2",
            ),
          )}
        </>
      ) : (
        <section className={styles.fallback}>
          <div className={styles.inner}>
            {post.title && !contentHasHeading ? (
              <h1
                className={styles.title}
                dangerouslySetInnerHTML={{ __html: post.title }}
              />
            ) : null}
            {post.content ? (
              <div
                className={styles.content}
                dangerouslySetInnerHTML={{
                  __html: ensureSingleH1(post.content),
                }}
              />
            ) : null}
          </div>
        </section>
      )}
    </article>
  );
}
