export const GET_PAGE = `
  query GetPage($id: ID!, $idType: PageIdType) {
    page(id: $id, idType: $idType) {
      id
      databaseId
      title
      slug
      uri
      content
    }
  }
`;

export const GET_FRONT_PAGE = `
  query GetFrontPage {
    page(id: 2711, idType: DATABASE_ID) {
      title
      uri

      template {
        __typename

        ... on Template_BlockPage {
          layoutBlocks {
            layoutBlocks {
              __typename

              ... on LayoutBlocksLayoutBlocksHeroLayout {
                headline
                bild {
                  node {
                    sourceUrl
                    altText
                  }
                }
                button1 {
                  title
                  url
                  target
                }
                button2 {
                  title
                  url
                  target
                }
              }
            }
          }
        }
      }
    }
  }
`;