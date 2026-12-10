import type { AcfLink, AlumniBlockData, AlumniData } from "@/lib/wordpress";
import styles from "./AlumniBlock.module.scss";
const WORDPRESS_HOSTNAME =
  process.env.WORDPRESS_HOSTNAME || "iota.lizaland.de";

type AlumniBlockProps = {
  block: AlumniBlockData;
};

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

function hasOption(options: string[] | null, value: string): boolean {
  return options?.some((option) => option.toLowerCase() === value) ?? false;
}

function getSectionClass(sectionClass: string | null): string {
  const normalized = sectionClass?.toLowerCase() ?? "";

  if (normalized.includes("light")) {
    return styles.light;
  }

  return styles.dark;
}

function AlumniLink({ link }: { link: AcfLink }) {
  if (!link.url || !link.title) {
    return null;
  }

  const target = link.target || undefined;

  return (
    <a
      className={styles.link}
      href={normalizeWordpressUrl(link.url)}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      target={target}
    >
      {link.title}
    </a>
  );
}

function AlumniRow({ alumni }: { alumni: AlumniData }) {
  if (!alumni.title && !alumni.text) {
    return null;
  }

  return (
    <li className={styles.row}>
      <p>
        <strong
          className={styles.name}
          dangerouslySetInnerHTML={{ __html: alumni.title || "" }}
        />
      </p>
      {alumni.text ? (
        <div
          className={styles.role}
          dangerouslySetInnerHTML={{ __html: alumni.text }}
        />
      ) : null}
    </li>
  );
}

export function AlumniBlock({ block }: AlumniBlockProps) {
  const alumnis =
    block.alumnis?.filter((alumni) => alumni.title || alumni.text) ?? [];
  const orderedAlumnis = hasOption(block.reverseOrder, "add")
    ? [...alumnis].reverse()
    : alumnis;
  const className = [
    styles.alumni,
    getSectionClass(block.alumniSectionClass),
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (!block.headline && !orderedAlumnis.length && !block.link) {
    return null;
  }

  return (
    <section
      className={className}
      data-section-class={block.alumniSectionClass || undefined}
    >
      <div className={styles.inner}>
        {block.headline ? (
          <h2
            className={styles.headline}
            dangerouslySetInnerHTML={{ __html: block.headline }}
          />
        ) : null}

        {orderedAlumnis.length ? (
          <ul className={styles.list}>
            {orderedAlumnis.map((alumni, index) => (
              <AlumniRow
                alumni={alumni}
                key={`${alumni.title || "alumni"}-${index}`}
              />
            ))}
          </ul>
        ) : null}

        {block.link ? <AlumniLink link={block.link} /> : null}
      </div>
    </section>
  );
}
