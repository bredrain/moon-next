type BlogPostRichTextProps = {
  className?: string;
  value: string | null;
};

export function BlogPostRichText({ className, value }: BlogPostRichTextProps) {
  if (!value) {
    return null;
  }

  return (
    <div className={className} dangerouslySetInnerHTML={{ __html: value }} />
  );
}
