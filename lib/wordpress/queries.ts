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

const HERO_BLOCK_FIELDS = /* GraphQL */ `
  fragment HeroBlockFields on LayoutBlocksLayoutBlocksHeroLayout {
    __typename
    headline
    nobottomspacing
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
    showAddToCalendar
    eventTitle
    startDateTime
    endDateTime
    description
    location
    eventUrl
    bild {
      node {
        sourceUrl
        altText
        title
        mediaDetails {
          width
          height
        }
      }
    }
  }
`;

const LAYOUT_BLOCK_FIELDS = /* GraphQL */ `
  fragment LayoutBlockFields on LayoutBlocksLayoutBlocksLayoutLayout {
    __typename
    headline
    text
    textRight
    showAddToCalendar
    eventTitle
    startDateTime
    endDateTime
    description
    location
    eventUrl
    imageClass
    imageText
    mode
    type
    nobottomspacing
    sectionClass
    button {
      title
      url
      target
    }
    link {
      title
      url
      target
    }
    downloadLink {
      link {
        title
        url
        target
      }
    }
    bild {
      node {
        sourceUrl
        altText
        title
        mediaDetails {
          width
          height
        }
      }
    }
  }
`;

const FEATURED_PROJECTS_BLOCK_FIELDS = /* GraphQL */ `
  fragment FeaturedProjectsBlockFields on LayoutBlocksLayoutBlocksFeaturedProjectsLayout {
    __typename
    headline
    nobottomspacing
    items {
      headline
      text
      imageText
      button {
        title
        url
        target
      }
      image {
        node {
          sourceUrl
          altText
          title
          mediaItemUrl
          mediaType
          mimeType
          srcSet
          sizes
          mediaDetails {
            width
            height
          }
        }
      }
    }
  }
`;

const IMAGE_ITEM_FIELDS = /* GraphQL */ `
  fragment ImageItemFields on LayoutBlocksLayoutBlocksImages {
    author
    desc
    bild {
      node {
        sourceUrl
        altText
        title
        mediaItemUrl
        mediaType
        mimeType
        srcSet
        sizes
        mediaDetails {
          width
          height
        }
      }
    }
  }
`;

const INFO_ICON_FIELDS = /* GraphQL */ `
  fragment InfoIconFields on LayoutBlocksLayoutBlocksIcons {
    bild {
      node {
        sourceUrl
        altText
        title
        mediaItemUrl
        mediaType
        mimeType
        srcSet
        sizes
        mediaDetails {
          width
          height
        }
      }
    }
  }
`;

const INFO_LINK_FIELDS = /* GraphQL */ `
  fragment InfoLinkFields on LayoutBlocksLayoutBlocksLinks {
    link {
      title
      url
      target
    }
  }
`;

const INFO_BLOCK_FIELDS = /* GraphQL */ `
  fragment InfoBlockFields on LayoutBlocksLayoutBlocksInfoblockLayout {
    __typename
    author
    headline
    nobottomspacing
    subtitle
    text
    type
    button {
      title
      url
      target
    }
    link {
      title
      url
      target
    }
    links {
      ...InfoLinkFields
    }
    sliderItems {
      author
      subtitle
      text
      bild {
        node {
          sourceUrl
          altText
          title
          mediaItemUrl
          mediaType
          mimeType
          srcSet
          sizes
          mediaDetails {
            width
            height
          }
        }
      }
    }
    images {
      ...ImageItemFields
    }
    icons {
      ...InfoIconFields
    }
    bild {
      node {
        sourceUrl
        altText
        title
        mediaItemUrl
        mediaType
        mimeType
        srcSet
        sizes
        mediaDetails {
          width
          height
        }
      }
    }
  }
`;

const GALLERY_BLOCK_FIELDS = /* GraphQL */ `
  fragment GalleryBlockFields on LayoutBlocksLayoutBlocksGalleryLayout {
    __typename
    author
    desc
    headline
    text
    type
    nobottomspacing
    status1
    status2
    status3
    subtitle1
    subtitle2
    subtitle3
    btn {
      title
      url
      target
    }
    eventBtn {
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
    bild1 {
      node {
        sourceUrl
        altText
        title
        mediaItemUrl
        mediaType
        mimeType
        srcSet
        sizes
        mediaDetails {
          width
          height
        }
      }
    }
    bild2 {
      node {
        sourceUrl
        altText
        title
        mediaItemUrl
        mediaType
        mimeType
        srcSet
        sizes
        mediaDetails {
          width
          height
        }
      }
    }
    bild3 {
      node {
        sourceUrl
        altText
        title
        mediaItemUrl
        mediaType
        mimeType
        srcSet
        sizes
        mediaDetails {
          width
          height
        }
      }
    }
    images {
      ...ImageItemFields
    }
  }
`;

const IMAGE_BLOCK_FIELDS = /* GraphQL */ `
  fragment ImageBlockFields on LayoutBlocksLayoutBlocksImageLayout {
    __typename
    image {
      node {
        sourceUrl
        altText
        title
        mediaItemUrl
        mediaType
        mimeType
        srcSet
        sizes
        mediaDetails {
          width
          height
        }
      }
    }
    mode
    nobottomspacing
  }
`;

const BOARD_BLOCK_FIELDS = /* GraphQL */ `
  fragment BoardBlockFields on LayoutBlocksLayoutBlocksBoardLayout {
    __typename
    btn {
      title
      url
      target
    }
    headline
    imagesBoard {
      ...BoardImageFields
    }
    nobottomspacing
    text
  }
`;

const BOARD_IMAGE_FIELDS = /* GraphQL */ `
  fragment BoardImageFields on LayoutBlocksLayoutBlocksImagesBoard {
    author
    text
    bild {
      node {
        sourceUrl
        altText
        title
        mediaItemUrl
        mediaType
        mimeType
        srcSet
        sizes
        mediaDetails {
          width
          height
        }
      }
    }
  }
`;

const TEAM_BLOCK_FIELDS = /* GraphQL */ `
  fragment TeamBlockFields on LayoutBlocksLayoutBlocksTeamLayout {
    __typename
    headline
    text
    nobottomspacing
    btn {
      title
      url
      target
    }
    imagesteam {
      ...TeamImageFields
    }
  }
`;

const TEAM_IMAGE_FIELDS = /* GraphQL */ `
  fragment TeamImageFields on LayoutBlocksLayoutBlocksImagesteam {
    author
    text
    bild {
      node {
        sourceUrl
        altText
        title
        mediaDetails {
          width
          height
        }
      }
    }
  }
`;

const ALUMNI_BLOCK_FIELDS = /* GraphQL */ `
  fragment AlumniBlockFields on LayoutBlocksLayoutBlocksAlumniblockLayout {
    __typename
    alumnis {
      title
      text
    }
    headline
    link {
      title
      url
      target
    }
    nobottomspacing
    reverseOrder
    alumniSectionClass: sectionClass
  }
`;

const BLOG_BLOCK_FIELDS = /* GraphQL */ `
  fragment BlogBlockFields on LayoutBlocksLayoutBlocksBlogLayout {
    __typename
    headline
    text
    type
  }
`;

const EVENTS_LIST_BLOCK_FIELDS = /* GraphQL */ `
  fragment EventsListBlockFields on LayoutBlocksLayoutBlocksEventsListLayout {
    __typename
  }
`;

const ARTISTS_LIST_BLOCK_FIELDS = /* GraphQL */ `
  fragment ArtistsListBlockFields on LayoutBlocksLayoutBlocksArtistsListLayout {
    __typename
    nobottomspacing
  }
`;

const BLOG_POST_CARD_FIELDS = /* GraphQL */ `
  fragment BlogPostCardFields on Post {
    databaseId
    title
    date
    uri
    excerpt
    categories {
      nodes {
        name
        slug
      }
    }
    featuredImage {
      node {
        sourceUrl
        altText
        title
        mediaDetails {
          width
          height
        }
      }
    }
  }
`;

const BLOG_TEMPLATE_IMAGE_FIELDS = /* GraphQL */ `
  fragment BlogTemplateImageFields on AcfMediaItemConnectionEdge {
    node {
      sourceUrl
      altText
      title
      mediaItemUrl
      mediaType
      mimeType
      srcSet
      sizes
      mediaDetails {
        width
        height
      }
    }
  }
`;

const BLOG_POST_DETAIL_FIELDS = /* GraphQL */ `
  ${BLOG_POST_CARD_FIELDS}
  ${BLOG_TEMPLATE_IMAGE_FIELDS}

  fragment BlogPostDetailFields on Post {
    __typename
    id
    slug
    content
    ...BlogPostCardFields
    blogTemplate {
      blogTemplate {
        __typename
        fieldGroupName
        ... on BlogTemplateBlogTemplateBlogHeroLayout {
          title
          publishedDate
          writtenBy
          keyWords {
            title
          }
          image {
            ...BlogTemplateImageFields
          }
        }
        ... on BlogTemplateBlogTemplateBlogLayoutLayout {
          title
          text
          type
          sectionBackground
          imageMaxWidth
          imageBottomText
          image {
            ...BlogTemplateImageFields
          }
          images {
            image1 {
              imageMaxWidth
              imageBottomText
              image {
                ...BlogTemplateImageFields
              }
            }
            image2 {
              imageMaxWidth
              imageBottomText
              image {
                ...BlogTemplateImageFields
              }
            }
          }
          twoColumn {
            leftText
            rightText
          }
        }
        ... on BlogTemplateBlogTemplateBlogImageLayout {
          imageMaxWidth
          imageBottomText
          image {
            ...BlogTemplateImageFields
          }
        }
        ... on BlogTemplateBlogTemplateBlogQuoteLayout {
          text
          author
        }
        ... on BlogTemplateBlogTemplateBlogSliderLayout {
          items {
            imageCaption
            image {
              ...BlogTemplateImageFields
            }
          }
        }
      }
    }
  }
`;

const WORKSHOP_FIELDS = /* GraphQL */ `
  fragment WorkshopFields on WorkshopItem {
    databaseId
    title
    date
    content
    uri
    featuredImage {
      node {
        sourceUrl
        altText
        title
        mediaDetails {
          width
          height
        }
      }
    }
    workshop {
      date
      aboutEvent
      facebookUrl
      location
      time
      featuredImage {
        node {
          sourceUrl
          altText
          title
          mediaDetails {
            width
            height
          }
        }
      }
      workshopImage {
        node {
          sourceUrl
          altText
          title
          srcSet
          sizes
          mediaDetails {
            width
            height
          }
        }
      }
    }
  }
`;

const TIMELINE_BLOCK_FIELDS = /* GraphQL */ `
  fragment TimelineBlockFields on LayoutBlocksLayoutBlocksTimelineLayout {
    __typename
    nobottomspacing
    timelineEvents {
      title
      date
      dateLabel
      place
      location
      latitude
      longitude
      description
      shortLabel
      comment
    }
  }
`;

const ACCORDION_BLOCK_FIELDS = /* GraphQL */ `
  fragment AccordionBlockFields on LayoutBlocksLayoutBlocksAccordionLayout {
    __typename
    cards {
      title
      text
      collapsenumber
      image {
        node {
          sourceUrl
          altText
          title
          mediaDetails {
            width
            height
          }
        }
      }
      items {
        title
        text
      }
    }
    nobottomspacing
    accordionSectionClass: sectionClass
    type
  }
`;

const FORM_BLOCK_FIELDS = /* GraphQL */ `
  fragment FormBlockFields on LayoutBlocksLayoutBlocksFormblockLayout {
    __typename
    id
    mode
    nestedColorMode
    nobottomspacing
    shortcode
    text
    title
  }
`;

const PAGE_FIELDS = /* GraphQL */ `
  ${HERO_BLOCK_FIELDS}
  ${LAYOUT_BLOCK_FIELDS}
  ${FEATURED_PROJECTS_BLOCK_FIELDS}
  ${IMAGE_ITEM_FIELDS}
  ${INFO_ICON_FIELDS}
  ${INFO_LINK_FIELDS}
  ${INFO_BLOCK_FIELDS}
  ${GALLERY_BLOCK_FIELDS}
  ${IMAGE_BLOCK_FIELDS}
  ${BOARD_BLOCK_FIELDS}
  ${BOARD_IMAGE_FIELDS}
  ${TEAM_BLOCK_FIELDS}
  ${TEAM_IMAGE_FIELDS}
  ${ALUMNI_BLOCK_FIELDS}
  ${BLOG_BLOCK_FIELDS}
  ${EVENTS_LIST_BLOCK_FIELDS}
  ${ARTISTS_LIST_BLOCK_FIELDS}
  ${TIMELINE_BLOCK_FIELDS}
  ${ACCORDION_BLOCK_FIELDS}
  ${FORM_BLOCK_FIELDS}

  fragment PageFields on Page {
    __typename
    id
    databaseId
    title
    slug
    uri
    content
    featuredImage {
      node {
        sourceUrl
        altText
        title
        mediaDetails {
          width
          height
        }
      }
    }
    isFrontPage
    template {
      __typename
      templateName
      ... on Template_BlockPage {
        pageOptions {
          footerBackground
        }
        layoutBlocks {
          layoutBlocks {
            __typename
            ...HeroBlockFields
            ...LayoutBlockFields
            ...FeaturedProjectsBlockFields
            ...InfoBlockFields
            ...GalleryBlockFields
            ...ImageBlockFields
            ...BoardBlockFields
            ...TeamBlockFields
            ...AlumniBlockFields
            ...BlogBlockFields
            ...EventsListBlockFields
            ...ArtistsListBlockFields
            ...TimelineBlockFields
            ...AccordionBlockFields
            ...FormBlockFields
          }
        }
      }
    }
  }
`;

const WORKSHOP_SINGLE_FIELDS = /* GraphQL */ `
  ${WORKSHOP_FIELDS}
  ${HERO_BLOCK_FIELDS}
  ${LAYOUT_BLOCK_FIELDS}
  ${FEATURED_PROJECTS_BLOCK_FIELDS}
  ${IMAGE_ITEM_FIELDS}
  ${INFO_ICON_FIELDS}
  ${INFO_LINK_FIELDS}
  ${INFO_BLOCK_FIELDS}
  ${GALLERY_BLOCK_FIELDS}
  ${IMAGE_BLOCK_FIELDS}
  ${BOARD_BLOCK_FIELDS}
  ${BOARD_IMAGE_FIELDS}
  ${TEAM_BLOCK_FIELDS}
  ${TEAM_IMAGE_FIELDS}
  ${ALUMNI_BLOCK_FIELDS}
  ${BLOG_BLOCK_FIELDS}
  ${EVENTS_LIST_BLOCK_FIELDS}
  ${ARTISTS_LIST_BLOCK_FIELDS}
  ${TIMELINE_BLOCK_FIELDS}
  ${ACCORDION_BLOCK_FIELDS}
  ${FORM_BLOCK_FIELDS}

  fragment WorkshopSingleFields on WorkshopItem {
    __typename
    id
    slug
    ...WorkshopFields
    layoutBlocks {
      layoutBlocks {
        __typename
        ...HeroBlockFields
        ...LayoutBlockFields
        ...FeaturedProjectsBlockFields
        ...InfoBlockFields
        ...GalleryBlockFields
        ...ImageBlockFields
        ...BoardBlockFields
        ...TeamBlockFields
        ...AlumniBlockFields
        ...BlogBlockFields
        ...EventsListBlockFields
        ...ArtistsListBlockFields
        ...TimelineBlockFields
        ...AccordionBlockFields
        ...FormBlockFields
      }
    }
  }
`;

export const GET_FRONT_PAGE_SETTINGS = /* GraphQL */ `
  query GetFrontPageSettings {
    generalSettings {
      timezone
    }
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
    generalSettings {
      timezone
    }
    nodeByUri(uri: $uri) {
      __typename
      ...PageFields
    }
  }
`;

export const GET_PAGE_WORKSHOPS = /* GraphQL */ `
  ${WORKSHOP_FIELDS}

  query GetPageWorkshops {
    workshop(first: 100) {
      nodes {
        ...WorkshopFields
      }
    }
  }
`;

export const GET_MOON_GALLERIES = /* GraphQL */ `
  query GetMoonGalleries($first: Int!, $after: String) {
    readingSettings {
      postsPerPage
    }
    moonGalleries(
      first: $first
      after: $after
      where: { orderby: [{ field: DATE, order: DESC }] }
    ) {
      nodes {
        databaseId
        submission {
          artist
          artistUrl
          featuredImage {
            node {
              sourceUrl
              altText
              title
            }
          }
        }
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`;

export const GET_BLOG_POSTS = /* GraphQL */ `
  ${BLOG_POST_CARD_FIELDS}

  query GetBlogPosts(
    $first: Int!
    $after: String
    $search: String
    $order: OrderEnum!
  ) {
    posts(
      first: $first
      after: $after
      where: { search: $search, orderby: [{ field: DATE, order: $order }] }
    ) {
      nodes {
        ...BlogPostCardFields
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`;

export const GET_LATEST_BLOG_POSTS = /* GraphQL */ `
  ${BLOG_POST_CARD_FIELDS}

  query GetLatestBlogPosts($first: Int!) {
    posts(first: $first, where: { orderby: [{ field: DATE, order: DESC }] }) {
      nodes {
        ...BlogPostCardFields
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`;

export const GET_BLOG_POST_BY_URI = /* GraphQL */ `
  ${BLOG_POST_DETAIL_FIELDS}

  query GetBlogPostByUri($uri: String!) {
    nodeByUri(uri: $uri) {
      __typename
      ...BlogPostDetailFields
    }
  }
`;

export const GET_WORKSHOP_BY_URI = /* GraphQL */ `
  ${WORKSHOP_SINGLE_FIELDS}

  query GetWorkshopByUri($uri: String!) {
    generalSettings {
      timezone
    }
    nodeByUri(uri: $uri) {
      __typename
      ...WorkshopSingleFields
    }
  }
`;

export const GET_MEDIA_ITEM_BY_SOURCE_URL = /* GraphQL */ `
  query GetMediaItemBySourceUrl($sourceUrl: ID!) {
    mediaItem(id: $sourceUrl, idType: SOURCE_URL) {
      sourceUrl
      altText
      mediaDetails {
        width
        height
      }
    }
  }
`;

export const GET_CF7_FORM = /* GraphQL */ `
  query GetCf7Form($hash: String!) {
    cf7Form(hash: $hash) {
      id
      title
      fields {
        type
        name
        label
        required
        placeholder
        options
      }
    }
  }
`;

export const GET_WORKSHOP_EVENTS = /* GraphQL */ `
  ${WORKSHOP_FIELDS}

  query GetWorkshopEvents($first: Int!, $after: String) {
    workshop(first: $first, after: $after) {
      nodes {
        ...WorkshopFields
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`;

export const GET_PRIMARY_NAVIGATION = /* GraphQL */ `
  query GetPrimaryNavigation {
    menus(where: { location: PRIMARY }) {
      nodes {
        menuItems(first: 50) {
          nodes {
            id
            databaseId
            parentDatabaseId
            order
            label
            path
            uri
            url
            target
          }
        }
      }
    }
  }
`;

export const GET_NAVIGATION_BY_MENU_SLUG = /* GraphQL */ `
  query GetNavigationByMenuSlug($slug: String!) {
    menus(where: { slug: $slug }) {
      nodes {
        menuItems(first: 50) {
          nodes {
            id
            databaseId
            parentDatabaseId
            order
            label
            path
            uri
            url
            target
          }
        }
      }
    }
  }
`;
