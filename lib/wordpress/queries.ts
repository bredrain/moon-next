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

              ... on LayoutBlocksLayoutBlocksTimelineLayout {
                nobottomspacing
                events {
                  title
                  bild {
                    node {
                      sourceUrl
                      altText
                    }
                  }
                  link {
                    title
                    url
                    target
                  }
                }
              }

              ... on LayoutBlocksLayoutBlocksGalleryLayout {
                headline
                text
                desc
                author
                nobottomspacing
                type
                subtitle1
                subtitle2
                subtitle3
                status1
                status2
                status3
                bild1 {
                  node {
                    sourceUrl
                    altText
                  }
                }
                bild2 {
                  node {
                    sourceUrl
                    altText
                  }
                }
                bild3 {
                  node {
                    sourceUrl
                    altText
                  }
                }
                btn {
                  title
                  url
                  target
                }
                link2 {
                  title
                  url
                  target
                }
                link3 {
                  title
                  url
                  target
                }
                eventBtn {
                  title
                  url
                  target
                }
                images {
                  author
                  desc
                  bild {
                    node {
                      sourceUrl
                      altText
                    }
                  }
                }
                events {
                  title
                  bild {
                    node {
                      sourceUrl
                      altText
                    }
                  }
                  link {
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
  }
`;
