import Link from "next/link";
import type { NavigationItem } from "@/lib/wordpress";
import styles from "./Footer.module.scss";

type FooterProps = {
  bottomNavigation: NavigationItem[];
  footerBackground?: string | null;
};

type FooterLink = {
  label: string;
  href: string;
};

const footerTopColumns: FooterLink[][] = [
  [
    { label: "Foundation", href: "https://moongallery.eu/foundation/" },
    { label: "Press & Media", href: "https://moongallery.eu/press-media/" },
    { label: "Shop", href: "https://shop.moongallery.eu/" },
  ],
  [
    { label: "Contact", href: "https://moongallery.eu/contact-2/" },
    { label: "Support", href: "https://moongallery.eu/support/" },
    { label: "Partners", href: "https://moongallery.eu/partners/" },
  ],
];

const mailchimpAction =
  "https://space.us19.list-manage.com/subscribe/post?u=6c23415cf13153d698fec818e&id=87846309dd&f_id=00bb34e7f0";

function FooterAnchor({
  href,
  label,
  target,
}: {
  href: string | null;
  label: string | null;
  target?: string | null;
}) {
  if (!href || !label) {
    return null;
  }

  if (href.startsWith("/")) {
    return <Link href={href}>{label}</Link>;
  }

  return (
    <a
      href={href}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      target={target || undefined}
    >
      {label}
    </a>
  );
}

function getThemeClass(footerBackground?: string | null): string {
  return footerBackground === "darkmode" ? styles.darkmode : styles.lightmode;
}

export function Footer({ bottomNavigation, footerBackground }: FooterProps) {
  return (
    <footer
      className={`${styles.footer} ${getThemeClass(footerBackground)}`}
      id="footer_block"
    >
      <div className={styles.inner}>
        <div className={styles.top}>
          <nav className={styles.topNavigation} aria-label="Footer navigation">
            {footerTopColumns.map((column, columnIndex) => (
              <ul className={styles.topList} key={columnIndex}>
                {column.map((item) => (
                  <li key={item.href}>
                    <FooterAnchor href={item.href} label={item.label} />
                  </li>
                ))}
              </ul>
            ))}
          </nav>

          <form
            action={mailchimpAction}
            className={styles.newsletter}
            method="post"
            name="mc-embedded-subscribe-form"
            noValidate
            rel="noopener"
            target="_blank"
          >
            <div className={styles.signupRow}>
              <label className={styles.emailLabel} htmlFor="mce-EMAIL">
                Email address
              </label>
              <input
                className={styles.emailInput}
                id="mce-EMAIL"
                name="EMAIL"
                placeholder="Enter your email"
                required
                type="email"
              />
              <button
                className={styles.submitButton}
                id="mc-embedded-subscribe"
                name="subscribe"
                type="submit"
                value="Sign Up"
              >
                Sign Up
              </button>
            </div>

            <label className={styles.consent} htmlFor="mce-CONSENT">
              <input
                className={styles.consentInput}
                id="mce-CONSENT"
                name="CONSENT"
                required
                type="checkbox"
                value="1"
              />
              <span className={styles.consentText}>
                I give my consent to receive email updates from Moon Gallery.
              </span>
            </label>

            <div aria-hidden="true" className={styles.honeypot}>
              <label htmlFor="mce-honeypot">Leave this field empty</label>
              <input
                id="mce-honeypot"
                name="b_6c23415cf13153d698fec818e_87846309dd"
                tabIndex={-1}
                type="text"
              />
            </div>
          </form>
        </div>

        {bottomNavigation.length > 0 ? (
          <nav className={styles.bottom} aria-label="Footer legal navigation">
            <ul className={styles.bottomList}>
              {bottomNavigation.map((item) => (
                <li key={item.id}>
                  <FooterAnchor
                    href={item.href}
                    label={item.label}
                    target={item.target}
                  />
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </footer>
  );
}
