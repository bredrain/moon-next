import { wordpressGraphQL } from "./graphql";
import {
  GET_FRONT_PAGE_SETTINGS,
  GET_PAGE_BY_DATABASE_ID,
  GET_PAGE_BY_URI,
} from "./queries";

type PageTemplate = {
  __typename: string;
  templateName: string | null;
  layoutBlocks?: {
    layoutBlocks: LayoutBlock[] | null;
  } | null;
} | null;

export type AcfLink = {
  title: string | null;
  url: string | null;
  target: string | null;
};

export type AcfImage = {
  node: {
    sourceUrl: string | null;
    altText: string | null;
    title: string | null;
    mediaDetails?: {
      width: number | null;
      height: number | null;
    } | null;
  };
} | null;

export type HeroBlockData = {
  __typename: "LayoutBlocksLayoutBlocksHeroLayout";
  headline: string | null;
  bild: AcfImage;
  button1: AcfLink | null;
  button2: AcfLink | null;
  nobottomspacing: string[] | null;
};

export type DownloadLinkData = {
  link: AcfLink | null;
};

export type LayoutBlockData = {
  __typename: "LayoutBlocksLayoutBlocksLayoutLayout";
  headline: string | null;
  text: string | null;
  textRight: string | null;
  bild: AcfImage;
  button: AcfLink | null;
  link: AcfLink | null;
  downloadLink: DownloadLinkData[] | null;
  imageClass: string | null;
  imageText: string | null;
  mode: string[] | null;
  type: string[] | null;
  nobottomspacing: string[] | null;
  sectionClass: string[] | null;
};

export type UnknownLayoutBlock = {
  __typename: string;
};

export type LayoutBlock = HeroBlockData | LayoutBlockData | UnknownLayoutBlock;

export type WordpressPage = {
  __typename: "Page";
  id: string;
  databaseId: number;
  title: string | null;
  slug: string | null;
  uri: string | null;
  content: string | null;
  isFrontPage: boolean;
  template: PageTemplate;
};

type FrontPageSettingsResponse = {
  readingSettings: {
    showOnFront: string | null;
    pageOnFront: number | null;
  };
};

type PageByDatabaseIdResponse = {
  page: WordpressPage | null;
};

type PageByUriResponse = {
  nodeByUri: WordpressPage | { __typename: string } | null;
};

export function isBlockPageTemplate(page: WordpressPage): boolean {
  return page.template?.__typename === "Template_BlockPage";
}

export function getLayoutBlocks(page: WordpressPage): LayoutBlock[] {
  return page.template?.layoutBlocks?.layoutBlocks ?? [];
}

export async function getWordpressFrontPage(): Promise<WordpressPage | null> {
  const settings = await wordpressGraphQL<FrontPageSettingsResponse>(
    GET_FRONT_PAGE_SETTINGS,
  );

  if (
    settings.readingSettings.showOnFront !== "page" ||
    settings.readingSettings.pageOnFront === null
  ) {
    return null;
  }

  const data = await wordpressGraphQL<PageByDatabaseIdResponse>(
    GET_PAGE_BY_DATABASE_ID,
    {
      id: String(settings.readingSettings.pageOnFront),
    },
  );

  return data.page;
}

export async function getWordpressPageByUri(
  uri: string,
): Promise<WordpressPage | null> {
  const data = await wordpressGraphQL<PageByUriResponse>(GET_PAGE_BY_URI, {
    uri,
  });

  if (data.nodeByUri?.__typename !== "Page" || !("id" in data.nodeByUri)) {
    return null;
  }

  return data.nodeByUri;
}

export function formatSlugAsUri(slug: string): string {
  const trimmedSlug = slug.replace(/^\/+|\/+$/g, "");

  return `/${trimmedSlug}/`;
}
