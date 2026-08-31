import type { AcfLink } from "@/lib/wordpress";
import styles from "./Button.module.scss";

type ButtonProps = {
  link?: AcfLink;
  label?: string;
  variant?: "primary" | "secondary";
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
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

export function Button({
  link,
  label,
  variant = "primary",
  className,
  onClick,
  disabled = false,
  type = "button",
}: ButtonProps) {
  const classNames = `${styles.button} ${styles[variant]} ${className || ""}`;
  const content = label || link?.title;

  if (onClick) {
    return (
      <button
        className={classNames}
        disabled={disabled}
        onClick={onClick}
        type={type}
      >
        {content}
      </button>
    );
  }

  if (!link?.url || !link.title) {
    return null;
  }

  const target = link.target || undefined;

  return (
    <a
      className={classNames}
      href={normalizeWordpressUrl(link.url)}
      rel={target === "_blank" ? "noreferrer" : undefined}
      target={target}
    >
      {content}
    </a>
  );
}
