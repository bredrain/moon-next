import { wordpressGraphQL } from "./graphql";
import {
  GET_FRONT_PAGE_SETTINGS,
  GET_PAGE_BY_DATABASE_ID,
  GET_PAGE_WORKSHOPS,
  GET_PAGE_BY_URI,
} from "./queries";
import { getContactFormForShortcode } from "./forms";
import type { ContactFormData } from "./forms";

type PageTemplate = {
  __typename: string;
  templateName: string | null;
  pageOptions?: {
    footerBackground: string[] | null;
  } | null;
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
    mediaItemUrl?: string | null;
    mediaType?: string | null;
    mimeType?: string | null;
    srcSet?: string | null;
    sizes?: string | null;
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
  showAddToCalendar: boolean | null;
  eventTitle: string | null;
  startDateTime: string | null;
  endDateTime: string | null;
  description: string | null;
  location: string | null;
  eventUrl: string | null;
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
  showAddToCalendar: boolean | null;
  eventTitle: string | null;
  startDateTime: string | null;
  endDateTime: string | null;
  description: string | null;
  location: string | null;
  eventUrl: string | null;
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

export type FeaturedProjectItemData = {
  headline: string | null;
  text: string | null;
  button: AcfLink | null;
  image: AcfImage;
  imageText: string | null;
};

export type FeaturedProjectsBlockData = {
  __typename: "LayoutBlocksLayoutBlocksFeaturedProjectsLayout";
  headline: string | null;
  items: FeaturedProjectItemData[] | null;
  nobottomspacing: string[] | null;
};

export type GalleryImageData = {
  author: string | null;
  bild: AcfImage;
  desc: string | null;
};

export type BoardImageData = {
  author: string | null;
  bild: AcfImage;
  text: string | null;
};

export type BoardBlockData = {
  __typename: "LayoutBlocksLayoutBlocksBoardLayout";
  btn: AcfLink | null;
  headline: string | null;
  imagesBoard: BoardImageData[] | null;
  nobottomspacing: string[] | null;
  text: string | null;
};

export type InfoBlockImageData = {
  author: string | null;
  bild: AcfImage;
  desc: string | null;
};

export type InfoBlockSliderItemData = {
  author: string | null;
  bild: AcfImage;
  subtitle: string | null;
  text: string | null;
};

export type InfoBlockIconData = {
  bild: AcfImage;
};

export type InfoBlockLinkData = {
  link: AcfLink | null;
};

export type InfoBlockData = {
  __typename: "LayoutBlocksLayoutBlocksInfoblockLayout";
  author: string | null;
  bild: AcfImage;
  button: AcfLink | null;
  headline: string | null;
  icons: InfoBlockIconData[] | null;
  images: InfoBlockImageData[] | null;
  link: AcfLink | null;
  links: InfoBlockLinkData[] | null;
  nobottomspacing: string[] | null;
  sliderItems: InfoBlockSliderItemData[] | null;
  subtitle: string | null;
  text: string | null;
  type: string[] | null;
};

export type WorkshopData = {
  databaseId: number;
  title: string | null;
  uri: string | null;
  date: string | null;
  content: string | null;
  featuredImage: AcfImage;
  workshop: {
    date: string | null;
    aboutEvent: string | null;
    location: string | null;
    time: string | null;
    facebookUrl?: string | null;
    featuredImage: AcfImage;
    workshopImage: AcfImage | null;
  } | null;
};

export type WorkshopExampleImageData = {
  sourceUrl: string;
  altText: string;
  width: number | null;
  height: number | null;
};

export type WorkshopSingleData = WorkshopData & {
  __typename: "WorkshopItem";
  id: string;
  slug: string | null;
  exampleImages: WorkshopExampleImageData[];
  wordpressTimezone: string | null;
  layoutBlocks?: {
    layoutBlocks: LayoutBlock[] | null;
  } | null;
};

export type OpenCallImageData = {
  sourceUrl: string;
  altText: string;
  width: number | null;
  height: number | null;
};

export type OpenCallInlineImageData = OpenCallImageData & {
  originalTag: string;
};

export type OpenCallSingleData = {
  title: string;
  uri: string;
  slug: string;
  featuredImage: OpenCallImageData | null;
  timeFrame: string | null;
  facebookUrl: string | null;
  callGuideline: string | null;
  downloadLink: string | null;
  contactForm: string | null;
  cf7Form?: ContactFormData;
  contactFormImages: OpenCallInlineImageData[];
  layoutBlocks?: {
    layoutBlocks: LayoutBlock[] | null;
  } | null;
};

export type GalleryBlockData = {
  __typename: "LayoutBlocksLayoutBlocksGalleryLayout";
  author: string | null;
  bild1: AcfImage;
  bild2: AcfImage;
  bild3: AcfImage;
  btn: AcfLink | null;
  desc: string | null;
  eventBtn: AcfLink | null;
  headline: string | null;
  images: GalleryImageData[] | null;
  link2: AcfLink | null;
  link3: AcfLink | null;
  nobottomspacing: string[] | null;
  status1: string | null;
  status2: string | null;
  status3: string | null;
  subtitle1: string | null;
  subtitle2: string | null;
  subtitle3: string | null;
  text: string | null;
  type: string[] | null;
};

export type ImageBlockData = {
  __typename: "LayoutBlocksLayoutBlocksImageLayout";
  image: AcfImage;
  mode: string[] | null;
  nobottomspacing: string[] | null;
};

export type TeamBlockData = {
  __typename: "LayoutBlocksLayoutBlocksTeamLayout";
  btn: AcfLink | null;
  headline: string | null;
  imagesteam: TeamImageData[] | null;
  nobottomspacing: string[] | null;
  text: string | null;
};

export type TeamImageData = {
  author: string | null;
  text: string | null;
  bild: AcfImage;
};

export type AlumniData = {
  title: string | null;
  text: string | null;
};

export type AlumniBlockData = {
  __typename: "LayoutBlocksLayoutBlocksAlumniblockLayout";
  alumnis: AlumniData[] | null;
  headline: string | null;
  link: AcfLink | null;
  nobottomspacing: string[] | null;
  reverseOrder: string[] | null;
  alumniSectionClass: string | null;
};

export type BlogBlockData = {
  __typename: "LayoutBlocksLayoutBlocksBlogLayout";
  headline: string | null;
  text: string | null;
  type: string[] | null;
};

export type EventsListBlockData = {
  __typename: "LayoutBlocksLayoutBlocksEventsListLayout";
};

export type ArtistsListBlockData = {
  __typename: "LayoutBlocksLayoutBlocksArtistsListLayout";
  nobottomspacing: string[] | null;
};

export type BlogPostData = {
  databaseId: number;
  title: string | null;
  date: string | null;
  uri: string | null;
  excerpt: string | null;
  content?: string | null;
  categories?: {
    nodes: BlogPostCategoryData[];
  } | null;
  featuredImage: AcfImage;
};

export type BlogPostCategoryData = {
  name: string | null;
  slug: string | null;
};

export type BlogKeywordData = {
  title: string | null;
};

export type BlogTwoColumnData = {
  leftText: string | null;
  rightText: string | null;
};

export type BlogNestedImageData = {
  image: AcfImage;
  imageBottomText: string | null;
  imageMaxWidth: string | null;
};

export type BlogImagesData = {
  image1: BlogNestedImageData | null;
  image2: BlogNestedImageData | null;
} | null;

export type BlogSliderItemData = {
  image: AcfImage;
  imageCaption: string | null;
};

export type BlogHeroData = {
  __typename: "BlogTemplateBlogTemplateBlogHeroLayout";
  fieldGroupName: string | null;
  image: AcfImage;
  keyWords: BlogKeywordData[] | null;
  publishedDate: string | null;
  title: string | null;
  writtenBy: string | null;
};

export type BlogLayoutData = {
  __typename: "BlogTemplateBlogTemplateBlogLayoutLayout";
  fieldGroupName: string | null;
  image: AcfImage;
  imageBottomText: string | null;
  imageMaxWidth: string | null;
  images: BlogImagesData;
  sectionBackground: string[] | null;
  text: string | null;
  title: string | null;
  twoColumn: BlogTwoColumnData | null;
  type: string[] | null;
};

export type BlogImageData = {
  __typename: "BlogTemplateBlogTemplateBlogImageLayout";
  fieldGroupName: string | null;
  image: AcfImage;
  imageBottomText: string | null;
  imageMaxWidth: string | null;
};

export type BlogQuoteData = {
  __typename: "BlogTemplateBlogTemplateBlogQuoteLayout";
  author: string | null;
  fieldGroupName: string | null;
  text: string | null;
};

export type BlogSliderData = {
  __typename: "BlogTemplateBlogTemplateBlogSliderLayout";
  fieldGroupName: string | null;
  items: BlogSliderItemData[] | null;
};

export type BlogTemplateLayout =
  | BlogHeroData
  | BlogLayoutData
  | BlogImageData
  | BlogQuoteData
  | BlogSliderData;

export type BlogTemplateData = {
  blogTemplate: BlogTemplateLayout[] | null;
} | null;

export type BlogPostDetailData = BlogPostData & {
  __typename: "Post";
  id: string;
  slug: string | null;
  blogTemplate: BlogTemplateData;
};

export type BlogPostsPageInfo = {
  endCursor: string | null;
  hasNextPage: boolean;
};

export type BlogPostsData = {
  nodes: BlogPostData[];
  pageInfo: BlogPostsPageInfo;
};

export type TimelineEventData = {
  title: string | null;
  date: string | null;
  dateLabel: string | null;
  place: string | null;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  description: string | null;
  shortLabel: string | null;
  comment: string | null;
};

export type TimelineBlockData = {
  __typename: "LayoutBlocksLayoutBlocksTimelineLayout";
  nobottomspacing: string[] | null;
  timelineEvents: TimelineEventData[] | null;
};

export type AccordionItemData = {
  title: string | null;
  text: string | null;
};

export type AccordionCardData = {
  title: string | null;
  text: string | null;
  collapsenumber: string | null;
  image: AcfImage;
  items: AccordionItemData[] | null;
};

export type AccordionBlockData = {
  __typename: "LayoutBlocksLayoutBlocksAccordionLayout";
  cards: AccordionCardData[] | null;
  nobottomspacing: string[] | null;
  accordionSectionClass: string | null;
  type: string[] | null;
};

export type FormBlockData = {
  __typename: "LayoutBlocksLayoutBlocksFormblockLayout";
  id: string | null;
  mode: string[] | null;
  nestedColorMode: string[] | null;
  nobottomspacing: string[] | null;
  shortcode: string | null;
  cf7Form?: ContactFormData;
  text: string | null;
  title: string | null;
};

export type UnknownLayoutBlock = {
  __typename: string;
};

export type LayoutBlock =
  | HeroBlockData
  | LayoutBlockData
  | FeaturedProjectsBlockData
  | InfoBlockData
  | GalleryBlockData
  | ImageBlockData
  | BoardBlockData
  | TeamBlockData
  | AlumniBlockData
  | BlogBlockData
  | EventsListBlockData
  | ArtistsListBlockData
  | TimelineBlockData
  | AccordionBlockData
  | FormBlockData
  | UnknownLayoutBlock;

export type WordpressPage = {
  __typename: "Page";
  id: string;
  databaseId: number;
  title: string | null;
  slug: string | null;
  uri: string | null;
  content: string | null;
  featuredImage: AcfImage;
  isFrontPage: boolean;
  template: PageTemplate;
  workshops: WorkshopData[];
  wordpressTimezone: string | null;
};

type FrontPageSettingsResponse = {
  generalSettings: {
    timezone: string | null;
  };
  readingSettings: {
    showOnFront: string | null;
    pageOnFront: number | null;
  };
};

type PageByDatabaseIdResponse = {
  page: Omit<WordpressPage, "wordpressTimezone"> | null;
};

type PageByUriResponse = {
  nodeByUri:
    | Omit<WordpressPage, "wordpressTimezone">
    | { __typename: string }
    | null;
  generalSettings: {
    timezone: string | null;
  };
};

type PageWorkshopsResponse = {
  workshop: {
    nodes: WorkshopData[];
  };
};

export function isBlockPageTemplate(page: WordpressPage): boolean {
  return page.template?.__typename === "Template_BlockPage";
}

export function getLayoutBlocks(page: WordpressPage): LayoutBlock[] {
  return page.template?.layoutBlocks?.layoutBlocks ?? [];
}

export async function resolveContactForms(
  blocks: LayoutBlock[],
): Promise<LayoutBlock[]> {
  return Promise.all(
    blocks.map(async (block) => {
      if (
        block.__typename !== "LayoutBlocksLayoutBlocksFormblockLayout" ||
        !("shortcode" in block)
      ) {
        return block;
      }

      const cf7Form = await getContactFormForShortcode(block.shortcode);

      return cf7Form ? { ...block, cf7Form } : block;
    }),
  );
}

export function getFooterBackground(page: WordpressPage): string | null {
  return page.template?.pageOptions?.footerBackground?.[0] ?? null;
}

function isEventsGalleryBlock(block: LayoutBlock): block is GalleryBlockData {
  return (
    block.__typename === "LayoutBlocksLayoutBlocksGalleryLayout" &&
    "type" in block &&
    Boolean(block.type?.some((type) => type.toLowerCase().includes("events")))
  );
}

function needsPageWorkshops(page: WordpressPage): boolean {
  return getLayoutBlocks(page).some(isEventsGalleryBlock);
}

async function getPageWorkshops(): Promise<WorkshopData[]> {
  const data =
    await wordpressGraphQL<PageWorkshopsResponse>(GET_PAGE_WORKSHOPS);

  return data.workshop?.nodes ?? [];
}

async function withRequiredWorkshops(
  page: WordpressPage,
): Promise<WordpressPage> {
  if (!needsPageWorkshops(page)) {
    return {
      ...page,
      workshops: [],
    };
  }

  return {
    ...page,
    workshops: await getPageWorkshops(),
  };
}

async function withContactForms(page: WordpressPage): Promise<WordpressPage> {
  const template = page.template;
  const layoutBlocks = template?.layoutBlocks;

  if (!template || !layoutBlocks?.layoutBlocks?.length) {
    return page;
  }

  return {
    ...page,
    template: {
      ...template,
      layoutBlocks: {
        ...layoutBlocks,
        layoutBlocks: await resolveContactForms(layoutBlocks.layoutBlocks),
      },
    },
  };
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

  if (!data.page) {
    return null;
  }

  return withContactForms(
    await withRequiredWorkshops({
      ...data.page,
      wordpressTimezone: settings.generalSettings.timezone,
    }),
  );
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

  return withContactForms(
    await withRequiredWorkshops({
      ...data.nodeByUri,
      wordpressTimezone: data.generalSettings.timezone,
    }),
  );
}

export function formatSlugAsUri(slug: string): string {
  const trimmedSlug = slug.replace(/^\/+|\/+$/g, "");

  return `/${trimmedSlug}/`;
}
