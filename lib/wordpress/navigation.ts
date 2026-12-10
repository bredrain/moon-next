import { wordpressGraphQL } from "./graphql";
import { GET_NAVIGATION_BY_MENU_SLUG, GET_PRIMARY_NAVIGATION } from "./queries";

export type NavigationItem = {
  id: string;
  databaseId: number;
  label: string | null;
  href: string | null;
  target: string | null;
  children: NavigationItem[];
};

type WordpressMenuItem = {
  id: string;
  databaseId: number;
  parentDatabaseId: number | null;
  order: number | null;
  label: string | null;
  path: string | null;
  uri: string | null;
  url: string | null;
  target: string | null;
};

type PrimaryNavigationResponse = {
  menus: {
    nodes: {
      menuItems: {
        nodes: WordpressMenuItem[];
      } | null;
    }[];
  } | null;
};

type NavigationByMenuSlugResponse = PrimaryNavigationResponse;

const NAVIGATION_REVALIDATE_SECONDS = 300;
const WORDPRESS_HOSTNAME =
  process.env.WORDPRESS_HOSTNAME || "iota.lizaland.de";

function normalizeWordpressHref(item: WordpressMenuItem): string | null {
  if (item.path) {
    return item.path;
  }

  if (item.uri) {
    return item.uri;
  }

  if (!item.url) {
    return null;
  }

  try {
    const parsedUrl = new URL(item.url);

    if (parsedUrl.hostname === WORDPRESS_HOSTNAME) {
      return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
    }
  } catch {
    return item.url;
  }

  return item.url;
}

export async function getPrimaryNavigation(): Promise<NavigationItem[]> {
  const data = await wordpressGraphQL<PrimaryNavigationResponse>(
    GET_PRIMARY_NAVIGATION,
    undefined,
    {
      cache: "force-cache",
      next: {
        revalidate: NAVIGATION_REVALIDATE_SECONDS,
        tags: ["navigation", "navigation:primary"],
      },
    },
  );

  return buildNavigationTree(data.menus?.nodes[0]?.menuItems?.nodes ?? []);
}

export async function getNavigationByMenuSlug(
  slug: string,
): Promise<NavigationItem[]> {
  const data = await wordpressGraphQL<NavigationByMenuSlugResponse>(
    GET_NAVIGATION_BY_MENU_SLUG,
    { slug },
    {
      cache: "force-cache",
      next: {
        revalidate: NAVIGATION_REVALIDATE_SECONDS,
        tags: ["navigation", `navigation:${slug}`],
      },
    },
  );

  return buildNavigationTree(data.menus?.nodes[0]?.menuItems?.nodes ?? []);
}

export async function getFooterBottomNavigation(): Promise<NavigationItem[]> {
  return getNavigationByMenuSlug("footer-navigation-bottom");
}

function buildNavigationTree(menuItems: WordpressMenuItem[]): NavigationItem[] {
  const sortedItems = [...menuItems].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );
  const itemsById = new Map<number, NavigationItem>();
  const rootItems: NavigationItem[] = [];

  sortedItems.forEach((item) => {
    itemsById.set(item.databaseId, {
      id: item.id,
      databaseId: item.databaseId,
      label: item.label,
      href: normalizeWordpressHref(item),
      target: item.target,
      children: [],
    });
  });

  sortedItems.forEach((item) => {
    const navigationItem = itemsById.get(item.databaseId);

    if (!navigationItem) {
      return;
    }

    if (item.parentDatabaseId) {
      const parent = itemsById.get(item.parentDatabaseId);

      if (parent) {
        parent.children.push(navigationItem);
      }

      return;
    }

    rootItems.push(navigationItem);
  });

  return rootItems;
}
