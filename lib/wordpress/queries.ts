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
