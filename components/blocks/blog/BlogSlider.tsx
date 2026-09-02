"use client";

import type { BlogSliderData } from "@/lib/wordpress";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { BlogPostMedia } from "./BlogPostMedia";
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
    adaptiveHeight: true,
    arrows: true,
    dots: true,
    fade: true,
    infinite: true,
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
              <BlogPostMedia className={styles.image} image={item.image} />
            </div>
          ))}
        </Slider>
      </div>
    </section>
  );
}
