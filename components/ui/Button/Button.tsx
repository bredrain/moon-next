import type { AcfLink } from "@/lib/wordpress";
import type { Ref } from "react";
import styles from "./Button.module.scss";

type ButtonProps = {
  link?: AcfLink;
  label?: string;
  variant?: "primary" | "secondary";
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  ariaHasPopup?: "dialog";
  ariaExpanded?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
};

const WORDPRESS_HOSTNAME =
  process.env.WORDPRESS_HOSTNAME || "iota.lizaland.de";

function normalizeWordpressUrl(url: string): string {
  try {
    const parsedUrl = new URL(url);

    if (parsedUrl.hostname === WORDPRESS_HOSTNAME) {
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
  ariaHasPopup,
  ariaExpanded,
  buttonRef,
}: ButtonProps) {
  const classNames = `${styles.button} ${styles[variant]} ${className || ""}`;
  const content = label || link?.title;

  if (onClick) {
    return (
      <button
        className={classNames}
        disabled={disabled}
        aria-haspopup={ariaHasPopup}
        aria-expanded={ariaExpanded}
        onClick={onClick}
        ref={buttonRef}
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
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      target={target}
    >
      {content}
    </a>
  );
}
