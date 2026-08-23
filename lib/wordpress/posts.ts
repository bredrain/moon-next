import { wordpressGraphQL } from "./graphql";
import { GET_BLOG_POSTS, GET_LATEST_BLOG_POSTS } from "./queries";
import type { BlogPostsData } from "./pages";

export type BlogSortOrder = "ASC" | "DESC";

type BlogPostsResponse = {
  posts: BlogPostsData;
};

export async function getBlogPosts({
  after,
  first,
  order,
  search,
}: {
  after?: string | null;
  first: number;
  order: BlogSortOrder;
  search?: string | null;
}): Promise<BlogPostsData> {
  const data = await wordpressGraphQL<BlogPostsResponse>(
    GET_BLOG_POSTS,
    {
      after: after || null,
      first,
      order,
      search: search?.trim() || null,
    },
    {
      next: {
        revalidate: 60,
      },
    },
  );

  return data.posts;
}

export async function getLatestBlogPosts(
  first: number,
): Promise<BlogPostsData> {
  const data = await wordpressGraphQL<BlogPostsResponse>(
    GET_LATEST_BLOG_POSTS,
    {
      first,
    },
    {
      next: {
        revalidate: 60,
      },
    },
  );

  return data.posts;
}
