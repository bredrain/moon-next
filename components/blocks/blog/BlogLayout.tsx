import type { BlogLayoutData, BlogNestedImageData } from "@/lib/wordpress";
import { Heading } from "@/components/ui/Heading/Heading";
import { BlogPostImageFigure } from "./BlogPostImageFigure";
import { BlogPostRichText } from "./BlogPostRichText";
import styles from "./BlogLayout.module.scss";

type BlogLayoutProps = {
  block: BlogLayoutData;
};

function hasOption(options: string[] | null, value: string): boolean {
  return (
    options?.some((option) => option.toLowerCase().includes(value)) ?? false
  );
}

function hasExactOption(options: string[] | null, value: string): boolean {
  return options?.some((option) => option === value) ?? false;
}

function isSimpleLayout(type: string[] | null): boolean {
  return !type?.length || hasExactOption(type, "Simple Layout");
}

function isTwoColumnLayout(type: string[] | null): boolean {
  return hasExactOption(type, "Two Column Layout");
}

function isLeftTextRightImageLayout(type: string[] | null): boolean {
  return hasExactOption(type, "Left Text Right Image");
}

function isRightTextLeftImageLayout(type: string[] | null): boolean {
  return hasExactOption(type, "Right Text Left Image");
}

function isTwoImagesLayout(type: string[] | null): boolean {
  return hasExactOption(type, "Two Images");
}

function NestedImage({ item }: { item: BlogNestedImageData | null }) {
  if (!item?.image?.node?.sourceUrl) {
    return null;
  }

  return (
    <BlogPostImageFigure
      image={item.image}
      imageBottomText={item.imageBottomText}
      imageMaxWidth={item.imageMaxWidth}
    />
  );
}

export function BlogLayout({ block }: BlogLayoutProps) {
  if (isSimpleLayout(block.type)) {
    const isDark = hasExactOption(block.sectionBackground, "dark");
    const simpleClassName = [
      styles.simpleLayout,
      isDark ? styles.dark : styles.light,
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <section
        className={simpleClassName}
        data-section-background={
          block.sectionBackground?.join(" ") || undefined
        }
        data-type={block.type?.join(" ") || undefined}
      >
        <div className={styles.blogContainer}>
          <div className={styles.simpleContent}>
            {block.title ? (
              <Heading
                as="h2"
                className={styles.simpleTitle}
                dangerouslySetInnerHTML={{ __html: block.title }}
              />
            ) : null}

            {block.text ? (
              <BlogPostRichText
                className={styles.simpleText}
                value={block.text}
              />
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  if (isTwoColumnLayout(block.type)) {
    const isDark = hasExactOption(block.sectionBackground, "dark");
    const twoColumnClassName = [
      styles.simpleLayout,
      isDark ? styles.dark : styles.light,
    ]
      .filter(Boolean)
      .join(" ");
    const leftText = block.twoColumn?.leftText ?? null;
    const rightText = block.twoColumn?.rightText ?? null;

    return (
      <section
        className={twoColumnClassName}
        data-section-background={
          block.sectionBackground?.join(" ") || undefined
        }
        data-type={block.type?.join(" ") || undefined}
      >
        <div className={styles.blogContainer}>
          <div className={styles.simpleContent}>
            {block.title ? (
              <Heading
                as="h2"
                className={styles.simpleTitle}
                dangerouslySetInnerHTML={{ __html: block.title }}
              />
            ) : null}

            {leftText || rightText ? (
              <div className={styles.twoColumnContent}>
                {leftText ? (
                  <BlogPostRichText className={styles.text} value={leftText} />
                ) : null}

                {rightText ? (
                  <BlogPostRichText className={styles.text} value={rightText} />
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  if (isLeftTextRightImageLayout(block.type)) {
    const isDark = hasExactOption(block.sectionBackground, "dark");
    const layoutClassName = [
      styles.simpleLayout,
      isDark ? styles.dark : styles.light,
    ]
      .filter(Boolean)
      .join(" ");
    const hasMainImage = Boolean(block.image?.node?.sourceUrl);

    return (
      <section
        className={layoutClassName}
        data-section-background={
          block.sectionBackground?.join(" ") || undefined
        }
        data-type={block.type?.join(" ") || undefined}
      >
        <div className={styles.blogContainer}>
          <div className={styles.leftTextRightImageContent}>
            <div className={styles.leftTextRightImageText}>
              {block.title ? (
                <Heading
                  as="h2"
                  className={styles.simpleTitle}
                  dangerouslySetInnerHTML={{ __html: block.title }}
                />
              ) : null}

              {block.text ? (
                <BlogPostRichText
                  className={styles.simpleText}
                  value={block.text}
                />
              ) : null}
            </div>

            {hasMainImage ? (
              <div className={styles.leftTextRightImageMedia}>
                <BlogPostImageFigure
                  image={block.image}
                  imageBottomText={block.imageBottomText}
                  imageMaxWidth={block.imageMaxWidth}
                />
              </div>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  if (isRightTextLeftImageLayout(block.type)) {
    const isDark = hasExactOption(block.sectionBackground, "dark");
    const layoutClassName = [
      styles.simpleLayout,
      isDark ? styles.dark : styles.light,
    ]
      .filter(Boolean)
      .join(" ");
    const hasMainImage = Boolean(block.image?.node?.sourceUrl);

    return (
      <section
        className={layoutClassName}
        data-section-background={
          block.sectionBackground?.join(" ") || undefined
        }
        data-type={block.type?.join(" ") || undefined}
      >
        <div className={styles.blogContainer}>
          <div className={styles.leftTextRightImageContent}>
            {hasMainImage ? (
              <div className={styles.leftTextRightImageMedia}>
                <BlogPostImageFigure
                  image={block.image}
                  imageBottomText={block.imageBottomText}
                  imageMaxWidth={block.imageMaxWidth}
                />
              </div>
            ) : null}

            <div className={styles.leftTextRightImageText}>
              {block.title ? (
                <Heading
                  as="h2"
                  className={styles.simpleTitle}
                  dangerouslySetInnerHTML={{ __html: block.title }}
                />
              ) : null}

              {block.text ? (
                <BlogPostRichText
                  className={styles.simpleText}
                  value={block.text}
                />
              ) : null}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (isTwoImagesLayout(block.type)) {
    const isDark = hasExactOption(block.sectionBackground, "dark");
    const layoutClassName = [
      styles.simpleLayout,
      isDark ? styles.dark : styles.light,
    ]
      .filter(Boolean)
      .join(" ");
    const imageItems = [block.images?.image1, block.images?.image2].filter(
      (item): item is BlogNestedImageData =>
        Boolean(item?.image?.node?.sourceUrl),
    );

    return (
      <section
        className={layoutClassName}
        data-section-background={
          block.sectionBackground?.join(" ") || undefined
        }
        data-type={block.type?.join(" ") || undefined}
      >
        <div className={styles.blogContainer}>
          <div className={styles.simpleContent}>
            {block.title ? (
              <Heading
                as="h2"
                className={styles.simpleTitle}
                dangerouslySetInnerHTML={{ __html: block.title }}
              />
            ) : null}

            {imageItems.length ? (
              <div className={styles.twoColumnContent}>
                {imageItems.map((item, index) => (
                  <div
                    className={styles.leftTextRightImageMedia}
                    key={`${item.image?.node?.sourceUrl}-${index}`}
                  >
                    <NestedImage item={item} />
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  const isDark = hasOption(block.sectionBackground, "dark");
  const isTwoColumn = hasOption(block.type, "two");
  const isLeftTextRightImage = hasOption(block.type, "left text right image");
  const hasMainImage = Boolean(block.image?.node?.sourceUrl);
  const hasNestedImages = Boolean(
    block.images?.image1?.image?.node?.sourceUrl ||
    block.images?.image2?.image?.node?.sourceUrl,
  );
  const hasTwoColumn = Boolean(
    block.twoColumn?.leftText || block.twoColumn?.rightText,
  );

  const className = [
    styles.layout,
    isDark ? styles.dark : styles.light,
    isLeftTextRightImage ? styles.leftTextRightImage : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section
      className={className}
      data-section-background={block.sectionBackground?.join(" ") || undefined}
      data-type={block.type?.join(" ") || undefined}
    >
      <div className={styles.inner}>
        <div className={styles.content}>
          <div className={styles.copy}>
            {block.title ? (
              <h2
                className={styles.title}
                dangerouslySetInnerHTML={{ __html: block.title }}
              />
            ) : null}

            <BlogPostRichText className={styles.text} value={block.text} />
          </div>

          {hasMainImage ? (
            <BlogPostImageFigure
              image={block.image}
              imageBottomText={block.imageBottomText}
              imageMaxWidth={block.imageMaxWidth}
            />
          ) : null}
        </div>

        {hasNestedImages ? (
          <div className={styles.images}>
            <NestedImage item={block.images?.image1 ?? null} />
            <NestedImage item={block.images?.image2 ?? null} />
          </div>
        ) : null}

        {hasTwoColumn ? (
          <div
            className={`${styles.twoColumn} ${
              isTwoColumn ? styles.twoColumnLayout : ""
            }`}
          >
            <BlogPostRichText
              className={styles.columnText}
              value={block.twoColumn?.leftText ?? null}
            />
            <BlogPostRichText
              className={styles.columnText}
              value={block.twoColumn?.rightText ?? null}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
