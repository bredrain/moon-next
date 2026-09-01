"use client";

import type { BlogSliderData } from "@/lib/wordpress";
import Slider from "react-slick";
import { BlogPostImageFigure } from "./BlogPostImageFigure";
import styles from "./BlogSlider.module.scss";

type BlogSliderProps = {
  block: BlogSliderData;
};

export function BlogSlider({ block }: BlogSliderProps) {
  const items =
    block.items?.filter((item) => Boolean(item.image?.node?.sourceUrl)) ?? [];

  if (!items.length) {
    return null;
  }

  const sliderSettings = {
    arrows: false,
    dots: items.length > 1,
    infinite: false,
    slidesToScroll: 1,
    slidesToShow: 1,
    swipe: true,
    touchMove: true,
  };

  return (
    <section className={styles.sliderBlock}>
      <div className={styles.inner}>
        <Slider className={styles.slider} {...sliderSettings}>
          {items.map((item, index) => (
            <div
              className={styles.slide}
              key={`${item.image?.node?.sourceUrl}-${index}`}
            >
              <BlogPostImageFigure
                image={item.image}
                imageBottomText={item.imageCaption}
                imageMaxWidth={null}
              />
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}
