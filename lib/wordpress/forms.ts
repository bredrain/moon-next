import { wordpressGraphQL } from "./graphql";
import { GET_CF7_FORM } from "./queries";
import {
  extractContactFormHash,
  isHardcodedContactFormHash,
} from "./form-utils";

export type ContactFormField = {
  type: string;
  name: string;
  label: string | null;
  required: boolean | null;
  placeholder: string | null;
  options: string[] | null;
};

export type ContactFormData = {
  id: string | number;
  title: string;
  fields: ContactFormField[];
};

type ContactFormResponse = {
  cf7Form: ContactFormData | null;
};

export async function getContactFormForShortcode(
  shortcode: string | null | undefined,
): Promise<ContactFormData | null> {
  const hash = extractContactFormHash(shortcode);

  if (!hash || isHardcodedContactFormHash(hash)) {
    return null;
  }

  const data = await wordpressGraphQL<ContactFormResponse>(GET_CF7_FORM, {
    hash,
  });

  return data.cf7Form;
}
