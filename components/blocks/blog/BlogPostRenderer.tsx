import type { BlogPostDetailData, BlogTemplateLayout } from "@/lib/wordpress";
import { BlogHero } from "./BlogHero";
import { BlogImage } from "./BlogImage";
import { BlogLayout } from "./BlogLayout";
import { BlogQuote } from "./BlogQuote";
import { BlogSlider } from "./BlogSlider";
import styles from "./BlogPostRenderer.module.scss";

type BlogPostRendererProps = {
  post: BlogPostDetailData;
};

function renderBlogTemplateBlock(
  block: BlogTemplateLayout,
  index: number,
  post: BlogPostDetailData,
) {
  switch (block.__typename) {
    case "BlogTemplateBlogTemplateBlogHeroLayout":
      return (
        <BlogHero
          block={block}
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

  return (
    <article className={styles.post} data-post-id={post.databaseId}>
      {blocks.length ? (
        blocks.map((block, index) =>
          renderBlogTemplateBlock(block, index, post),
        )
      ) : (
        <section className={styles.fallback}>
          <div className={styles.inner}>
            {post.title ? (
              <h1
                className={styles.title}
                dangerouslySetInnerHTML={{ __html: post.title }}
              />
            ) : null}
            {post.content ? (
              <div
                className={styles.content}
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
            ) : null}
          </div>
        </section>
      )}
    </article>
  );
}
