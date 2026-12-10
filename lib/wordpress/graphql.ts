import { secureWordPressHtmlLinks } from "./html";

const WORDPRESS_GRAPHQL_ENDPOINT = process.env.WORDPRESS_GRAPHQL_URL;

type GraphQLErrorResponse = {
  message: string;
};

type GraphQLResponse<TData> = {
  data?: TData;
  errors?: GraphQLErrorResponse[];
};

type GraphQLVariables = Record<string, unknown>;

type WordpressGraphQLRequestInit = RequestInit & {
  next?: {
    revalidate?: number | false;
    tags?: string[];
  };
};

function secureWordPressHtml<TData>(value: TData): TData {
  if (typeof value === "string") {
    return secureWordPressHtmlLinks(value) as TData;
  }

  if (Array.isArray(value)) {
    return value.map(secureWordPressHtml) as TData;
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        secureWordPressHtml(item),
      ]),
    ) as TData;
  }

  return value;
}

export async function wordpressGraphQL<TData>(
  query: string,
  variables?: GraphQLVariables,
  init?: WordpressGraphQLRequestInit,
): Promise<TData> {
  if (!WORDPRESS_GRAPHQL_ENDPOINT) {
    throw new Error("WORDPRESS_GRAPHQL_URL is not configured.");
  }

  const { headers, next, ...requestInit } = init ?? {};

  const response = await fetch(WORDPRESS_GRAPHQL_ENDPOINT, {
    ...requestInit,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify({
      query,
      variables,
    }),
    next: {
      revalidate: 60,
      ...next,
    },
  });
//   console.log("wordpressGraphQL request:", {
//     query,
//     variables,
//     requestInit,
//   });
// console.log("wordpressGraphQL response:", response);
  if (!response.ok) {
    throw new Error(`WPGraphQL request failed with status ${response.status}`);
  }

  const result = (await response.json()) as GraphQLResponse<TData>;

  if (result.errors?.length) {
    throw new Error(result.errors.map((error) => error.message).join("\n"));
  }

  if (!result.data) {
    throw new Error("WPGraphQL response did not include data.");
  }

  return secureWordPressHtml(result.data);
}
