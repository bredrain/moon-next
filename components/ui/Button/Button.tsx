import type { AcfLink } from "@/lib/wordpress";
import styles from "./Button.module.scss";

type ButtonProps = {
  link: AcfLink;
  variant?: "primary" | "secondary";
  className?: string;
};

function normalizeWordpressUrl(url: string): string {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname === "iota.lizaland.de") {
      return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
    }
  } catch {
    return url;
  }

  return url;
}

export function Button({ link, variant = "primary", className }: ButtonProps) {
  if (!link.url || !link.title) {
    return null;
  }

  const target = link.target || undefined;

  return (
    <a
      className={`${styles.button} ${styles[variant]} ${className || ""}`}
      href={normalizeWordpressUrl(link.url)}
      rel={target === "_blank" ? "noreferrer" : undefined}
      target={target}
    >
      {link.title}
    </a>
  );
}
