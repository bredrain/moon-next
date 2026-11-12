"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button/Button";
import type { AcfLink, NavigationItem } from "@/lib/wordpress";
import styles from "./Header.module.scss";

type HeaderProps = {
  navigation: NavigationItem[];
};

const getInvolvedLink: AcfLink = {
  title: "GET INVOLVED",
  url: "/contact-2/",
  target: null,
};

function NavigationLink({
  item,
  onNavigate,
  onClick,
  isExpanded,
}: {
  item: NavigationItem;
  onNavigate: () => void;
  onClick?: () => void;
  isExpanded?: boolean;
}) {
  if (!item.href) {
    return (
      <span
        className={`${styles.navLabel} ${
          isExpanded ? styles.navLabelOpen : ""
        }`}
        onClick={onClick}
      >
        {item.label}
      </span>
    );
  }

  if (item.href.startsWith("/")) {
    return (
      <Link
        className={styles.navLink}
        href={item.href}
        onClick={(event) => {
          if (onClick) {
            event.preventDefault();
            onClick();
            return;
          }

          onNavigate();
        }}
      >
        {item.label}
      </Link>
    );
  }

  return (
    <a
      className={styles.navLink}
      href={item.href}
      onClick={(event) => {
        if (onClick) {
          event.preventDefault();
          onClick();
          return;
        }

        onNavigate();
      }}
      rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
      target={item.target || undefined}
    >
      {item.label}
    </a>
  );
}

export function Header({ navigation }: HeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
    };
  }, [isMenuOpen]);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    function handleScroll() {
      if (isMenuOpen) {
        return;
      }

      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY;

      if (currentScrollY <= 20) {
        setIsSticky(false);
      } else if (delta > 8) {
        setIsSticky(true);
      } else if (delta < -8) {
        setIsSticky(false);
      }

      lastScrollY = currentScrollY;
    }

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header
      className={`${styles.header} ${isSticky ? styles.sticky : ""} ${
        isMenuOpen ? styles.open : ""
      }`}
    >
      <div className={styles.bar}>
        <Link className={styles.brand} href="/" aria-label="Moon Gallery home">
          <Image
            src="/images/moon-gallery-logo.svg"
            alt="Moon Gallery"
            width={150}
            height={50}
            loading="eager"
          />
        </Link>

        <button
          className={styles.menuButton}
          type="button"
          aria-controls="primary-navigation"
          aria-expanded={isMenuOpen}
          aria-label="Open navigation"
          onClick={() => setIsMenuOpen(true)}
        ></button>
      </div>

      <div
        className={styles.overlay}
        id="primary-navigation"
        aria-hidden={!isMenuOpen}
      >
        <div className={styles.overlaywrap}>
          <button
            className={styles.closeButton}
            type="button"
            aria-label="Close navigation"
            onClick={closeMenu}
          >
            <span>Close</span>
          </button>

          <nav className={styles.nav} aria-label="Primary navigation">
            <ul className={styles.navList}>
              {navigation.map((item) => {
                const hasChildren = item.children.length > 0;
                const isExpanded = expandedItemId === item.id;

                return (
                  <li className={styles.navItem} key={item.id}>
                    <div className={styles.navRow}>
                      <NavigationLink
                        item={item}
                        onNavigate={closeMenu}
                        isExpanded={isExpanded}
                        onClick={
                          hasChildren
                            ? () =>
                                setExpandedItemId(isExpanded ? null : item.id)
                            : undefined
                        }
                      />
                    </div>

                    {hasChildren && (
                      <ul
                        className={`${styles.subNavList} ${
                          isExpanded ? styles.subNavOpen : ""
                        }`}
                      >
                        <div className={styles.subNavInner}>
                          {item.children.map((child) => (
                            <li key={child.id}>
                              <NavigationLink
                                item={child}
                                onNavigate={closeMenu}
                              />
                            </li>
                          ))}
                        </div>
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <Button
            className={styles.cta}
            link={getInvolvedLink}
            variant="primary"
          />
        </div>
      </div>
    </header>
  );
}
