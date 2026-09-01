import type { BlogPostData } from "@/lib/wordpress";
import Link from "next/link";
import styles from "./BlogBlock.module.scss";

function normalizeWordpressUrl(url: string): string {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname === "iota.lizaland.de") {
      return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
    }
  } catch {
    return url;
  }

  return url;
}

function formatDate(date: string | null): string | null {
  if (!date) {
    return null;
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsedDate);
}

function PostCard({ post }: { post: BlogPostData }) {
  const image = post.featuredImage?.node;
  const postUrl = post.uri ? normalizeWordpressUrl(post.uri) : "#";
  const formattedDate = formatDate(post.date);

  return (
    <Link className={styles.card} href={postUrl}>
      <span className={styles.imageWrap}>
        {image?.sourceUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            alt={image.altText || post.title || image.title || ""}
            className={styles.image}
            height={image.mediaDetails?.height ?? undefined}
            src={image.sourceUrl}
            width={image.mediaDetails?.width ?? undefined}
          />
        ) : null}
      </span>

      {formattedDate ? (
        <time className={styles.date} dateTime={post.date || undefined}>
          {formattedDate}
        </time>
      ) : null}

      <span className={styles.meta}>
        {post.title ? (
          <span
            className={styles.title}
            dangerouslySetInnerHTML={{ __html: post.title }}
          />
        ) : null}

        {post.excerpt ? (
          <span
            className={styles.excerpt}
            dangerouslySetInnerHTML={{ __html: post.excerpt }}
          />
        ) : null}

        <span aria-hidden="true" className={styles.plus}>
          +
        </span>
      </span>
    </Link>
  );
}

export function BlogPostsGrid({ posts }: { posts: BlogPostData[] }) {
  return (
    <div className={styles.posts}>
      {posts.map((post) => (
        <PostCard key={post.databaseId} post={post} />
      ))}
    </div>
  );
}
