import type { BlogPostData } from "@/lib/wordpress";
import Image from "next/image";
import Link from "next/link";
import styles from "./BlogBlock.module.scss";

const WORDPRESS_HOSTNAME =
  process.env.WORDPRESS_HOSTNAME || "iota.lizaland.de";

function normalizeWordpressUrl(url: string): string {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname === WORDPRESS_HOSTNAME) {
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

function PostCard({
  isPriority = false,
  post,
}: {
  isPriority?: boolean;
  post: BlogPostData;
}) {
  const image = post.featuredImage?.node;
  const postUrl = post.uri ? normalizeWordpressUrl(post.uri) : "#";
  const formattedDate = formatDate(post.date);

  return (
    <Link className={styles.card} href={postUrl}>
      <span className={styles.imageWrap}>
        {image?.sourceUrl ? (
          <Image
            alt={image.altText ?? ""}
            className={styles.image}
            height={image.mediaDetails?.height ?? undefined}
            loading={isPriority ? "eager" : "lazy"}
            priority={isPriority}
            sizes="(min-width: 992px) 33vw, (min-width: 768px) 50vw, 100vw"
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

      <div className={styles.meta}>
        <div>
          {post.title ? (
            <h2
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
        </div>

        <span className={styles.plusLink}>
          <svg
            className={styles.plus}
            width="26"
            height="27"
            viewBox="0 0 26 27"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M10.552 11.0519V0.491943H15.448V11.0519H26.008V15.9479H15.448V26.5079H10.552V15.9479H-0.00799561V11.0519H10.552Z"
              fill="#EFEFEF"
            />
          </svg>
        </span>
      </div>
    </Link>
  );
}

export function BlogPostsGrid({ posts }: { posts: BlogPostData[] }) {
  return (
    <div className={styles.posts}>
      {posts.map((post, index) => (
        <PostCard isPriority={index === 0} key={post.databaseId} post={post} />
      ))}
    </div>
  );
}
