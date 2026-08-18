declare module "react-slick" {
  import type { ComponentType, ReactNode } from "react";

  export type Settings = {
    afterChange?: (currentSlide: number) => void;
    arrows?: boolean;
    children?: ReactNode;
    className?: string;
    dots?: boolean;
    infinite?: boolean;
    slidesToScroll?: number;
    slidesToShow?: number;
    swipe?: boolean;
    touchMove?: boolean;
  };

  const Slider: ComponentType<Settings>;

  export default Slider;
}
