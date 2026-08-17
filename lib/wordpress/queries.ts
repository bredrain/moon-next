export const GET_PAGES = /* GraphQL */ `
  query GetPages {
    pages(first: 10) {
      nodes {
        id
        title
        uri
      }
    }
  }
`;

const PAGE_FIELDS = /* GraphQL */ `
  fragment PageFields on Page {
    __typename
    id
    databaseId
    title
    slug
    uri
    content
    isFrontPage
    template {
      __typename
      templateName
    }
  }
`;

export const GET_FRONT_PAGE_SETTINGS = /* GraphQL */ `
  query GetFrontPageSettings {
    readingSettings {
      showOnFront
      pageOnFront
    }
  }
`;

export const GET_PAGE_BY_DATABASE_ID = /* GraphQL */ `
  ${PAGE_FIELDS}

  query GetPageByDatabaseId($id: ID!) {
    page(id: $id, idType: DATABASE_ID) {
      ...PageFields
    }
  }
`;

export const GET_PAGE_BY_URI = /* GraphQL */ `
  ${PAGE_FIELDS}

  query GetPageByUri($uri: String!) {
    nodeByUri(uri: $uri) {
      __typename
      ...PageFields
    }
  }
`;
