import type { HTMLAttributes, ReactNode } from "react";
import styles from "./Heading.module.scss";

type HeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
type HeadingVariant = "section" | "hero";

type HeadingProps = Omit<HTMLAttributes<HTMLHeadingElement>, "children"> & {
  as?: HeadingLevel;
  children?: ReactNode;
  variant?: HeadingVariant;
};

export function Heading({
  as: Component = "h2",
  children,
  className,
  variant = "section",
  ...props
}: HeadingProps) {
  const classNames = [styles.heading, styles[variant], className]
    .filter(Boolean)
    .join(" ");

  if (props.dangerouslySetInnerHTML) {
    return <Component className={classNames} {...props} />;
  }

  return (
    <Component className={classNames} {...props}>
      {children}
    </Component>
  );
}
