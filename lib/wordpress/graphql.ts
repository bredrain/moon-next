const WORDPRESS_GRAPHQL_URL =
  process.env.WORDPRESS_GRAPHQL_URL;

export async function fetchGraphQL(
  query: string,
  variables?: Record<string, unknown>
) {
  if (!WORDPRESS_GRAPHQL_URL) {
    throw new Error("WORDPRESS_GRAPHQL_URL is not defined");
  }

  const response = await fetch(WORDPRESS_GRAPHQL_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `GraphQL request failed: ${response.status}`
    );
  }

  const result = await response.json();

  if (result.errors) {
    console.error(result.errors);
    throw new Error("GraphQL error");
  }

  return result.data;
}