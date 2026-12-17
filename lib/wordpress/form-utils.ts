export const GENERAL_CONTACT_FORM_HASH = "fc4eee5";
export const ABOUT_US_CONTACT_FORM_HASH = "6269305";
export const ARTISTS_CONTACT_FORM_HASH = "b7ee74d";

export function extractContactFormHash(
  shortcode: string | null | undefined,
): string | null {
  const match = shortcode?.match(
    /\[contact-form-7\b[^\]]*\bid\s*=\s*(["'])([^"']+)\1/i,
  );

  return match?.[2] ?? null;
}

export function isHardcodedContactFormHash(hash: string | null): boolean {
  return (
    hash === GENERAL_CONTACT_FORM_HASH ||
    hash === ABOUT_US_CONTACT_FORM_HASH ||
    hash === ARTISTS_CONTACT_FORM_HASH
  );
}
