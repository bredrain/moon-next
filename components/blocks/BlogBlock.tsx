import type {
  BlogBlockData,
  BlogPostData,
  BlogPostsData,
} from "@/lib/wordpress";
import { getBlogPosts, getLatestBlogPosts } from "@/lib/wordpress";
import { BlogListing } from "./BlogListing";
import { BlogPostsGrid } from "./BlogPostCards";
import styles from "./BlogBlock.module.scss";
import { Button } from "@/components/ui/Button/Button";

type BlogBlockProps = {
  block: BlogBlockData;
};

const BLOG_PAGE_SIZE = 9;
const TEASER_POST_COUNT = 3;

function hasType(block: BlogBlockData, value: string): boolean {
  return (
    block.type?.some((type) => type.toLowerCase().includes(value)) ?? false
  );
}

function TeaserIntro({ block }: { block: BlogBlockData }) {
  return (
    <div className={styles.teaserIntro}>
      <div className={styles.copy}>
        {block.headline ? (
          <h2
            className={styles.headline}
            dangerouslySetInnerHTML={{ __html: block.headline }}
          />
        ) : null}

        {block.text ? (
          <div
            className={styles.text}
            dangerouslySetInnerHTML={{ __html: block.text }}
          />
        ) : null}
      </div>

      <Button
        label="To blog"
        variant="secondary"
        className={styles.toBlogButton}
        link={{
          title: "To blog",
          url: "/blog/",
          target: "",
        }}
      />
    </div>
  );
}

function BlogTeaser({
  block,
  posts,
}: {
  block: BlogBlockData;
  posts: BlogPostData[];
}) {
  return (
    <section className={styles.teaser}>
      <div className={styles.inner}>
        <TeaserIntro block={block} />
        <BlogPostsGrid posts={posts.slice(0, TEASER_POST_COUNT)} />
      </div>
    </section>
  );
}

export async function BlogBlock({ block }: BlogBlockProps) {
  if (hasType(block, "teaser")) {
    const latestPosts = await getLatestBlogPosts(TEASER_POST_COUNT);

    return <BlogTeaser block={block} posts={latestPosts.nodes} />;
  }

  const initialPosts: BlogPostsData = await getBlogPosts({
    first: BLOG_PAGE_SIZE,
    order: "DESC",
  });

  return <BlogListing initialPosts={initialPosts} pageSize={BLOG_PAGE_SIZE} />;
}
