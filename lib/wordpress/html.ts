export function secureWordPressHtmlLinks(html: string): string {
  return html.replace(/<a\b[^>]*>/gi, (anchor) => {
    const target = anchor.match(
      /(?:^|\s)target\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i,
    );

    if ((target?.[1] ?? target?.[2] ?? target?.[3])?.toLowerCase() !== "_blank") {
      return anchor;
    }

    const rel = anchor.match(
      /(?:^|\s)rel\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i,
    );
    const relValue = rel?.[1] ?? rel?.[2] ?? rel?.[3] ?? "";
    const relTokens = new Set(relValue.split(/\s+/).filter(Boolean));
    relTokens.add("noopener");
    relTokens.add("noreferrer");

    if (!rel) {
      return anchor.replace(/\/?>$/, (end) => ` rel="${[...relTokens].join(" ")}"${end}`);
    }

    const quote = rel[1] !== undefined ? '"' : rel[2] !== undefined ? "'" : '"';
    const replacement = `rel=${quote}${[...relTokens].join(" ")}${quote}`;
    const leadingWhitespace = rel[0].match(/^\s*/)?.[0] ?? "";

    return anchor.replace(rel[0], `${leadingWhitespace}${replacement}`);
  });
}

export function ensureSingleH1(html: string): string {
  let hasPrimaryHeading = false;

  return html.replace(
    /<h1\b([^>]*)>([\s\S]*?)<\/h1>/gi,
    (_heading, attributes: string, content: string) => {
      if (!hasPrimaryHeading) {
        hasPrimaryHeading = true;
        return `<h1${attributes}>${content}</h1>`;
      }

      return `<h2${attributes}>${content}</h2>`;
    },
  );
}
