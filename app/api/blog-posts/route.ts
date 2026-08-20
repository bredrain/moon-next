import { NextResponse } from "next/server";
import { getBlogPosts, type BlogSortOrder } from "@/lib/wordpress";

const DEFAULT_PAGE_SIZE = 9;
const MAX_PAGE_SIZE = 12;

function getPageSize(value: string | null): number {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 1) {
    return DEFAULT_PAGE_SIZE;
  }

  return Math.min(parsed, MAX_PAGE_SIZE);
}

function getOrder(value: string | null): BlogSortOrder {
  return value === "ASC" ? "ASC" : "DESC";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const posts = await getBlogPosts({
      after: searchParams.get("after"),
      first: getPageSize(searchParams.get("first")),
      order: getOrder(searchParams.get("order")),
      search: searchParams.get("search"),
    });

    return NextResponse.json(posts);
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Unable to load blog posts.",
      },
      {
        status: 500,
      },
    );
  }
}
