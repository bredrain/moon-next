import { NextResponse } from "next/server";
import { getArtists, type ArtistSortOrder } from "@/lib/wordpress";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 10;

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

function getOrder(value: string | null): ArtistSortOrder {
  return value === "ASC" ? "ASC" : "DESC";
}

function getLetter(value: string | null): string | null {
  const letter = value?.trim().slice(0, 1).toUpperCase();

  return letter && /^[A-Z]$/.test(letter) ? letter : null;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const artists = await getArtists({
      first: getPageSize(searchParams.get("first")),
      letter: getLetter(searchParams.get("letter")),
      order: getOrder(searchParams.get("order")),
      page: getPage(searchParams.get("page")),
      search: searchParams.get("search"),
    });

    return NextResponse.json(artists);
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Unable to load artists.",
      },
      {
        status: 500,
      },
    );
  }
}
