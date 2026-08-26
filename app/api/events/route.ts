import { NextResponse } from "next/server";
import { getEvents, type EventSortOrder } from "@/lib/wordpress";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 20;

function getPageSize(value: string | null): number {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 1) {
    return DEFAULT_PAGE_SIZE;
  }

  return Math.min(parsed, MAX_PAGE_SIZE);
}

function getPage(value: string | null): number {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed < 1) {
    return 1;
  }

  return Math.floor(parsed);
}

function getOrder(value: string | null): EventSortOrder {
  return value === "ASC" ? "ASC" : "DESC";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const events = await getEvents({
      first: getPageSize(searchParams.get("first")),
      order: getOrder(searchParams.get("order")),
      page: getPage(searchParams.get("page")),
      search: searchParams.get("search"),
    });

    return NextResponse.json(events);
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Unable to load events.",
      },
      {
        status: 500,
      },
    );
  }
}
