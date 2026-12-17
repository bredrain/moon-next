import { NextResponse } from "next/server";
import {
  extractContactFormHash,
  isHardcodedContactFormHash,
} from "@/lib/wordpress/form-utils";

type ContactFormConfig = {
  contactFormId: string;
  unitTag: string;
};

type LegacyRequestBody = {
  name?: string;
  email?: string;
  subject?: string;
  role?: string;
  organization?: string;
  message?: string;
  id?: string;
  shortcode?: string | null;
  _wpcf7_recaptcha_response?: string;
};

function appendJsonValue(formData: FormData, name: string, value: unknown) {
  const values = Array.isArray(value) ? value : [value];

  values.forEach((item) => {
    if (
      typeof item === "string" ||
      typeof item === "number" ||
      typeof item === "boolean"
    ) {
      formData.append(name, String(item));
    }
  });
}

const generalFormConfig: ContactFormConfig = {
  contactFormId: "3758",
  unitTag: "wpcf7-f3758-p0-o1",
};

const aboutUsFormConfig: ContactFormConfig = {
  contactFormId: "3380",
  unitTag: "wpcf7-f3380-p0-o1",
};

const artistsFormConfig: ContactFormConfig = {
  contactFormId: "3729",
  unitTag: "wpcf7-f3729-p0-o1",
};

function getValue(formData: FormData, name: string): string {
  const value = formData.get(name);

  return typeof value === "string" ? value : "";
}

function isAboutUsShortcode(shortcode: string): boolean {
  return shortcode.includes('contact-form-7 id="6269305"');
}

function isArtistsShortcode(shortcode: string): boolean {
  return shortcode.includes('contact-form-7 id="b7ee74d"');
}

function getLegacyValue(
  body: LegacyRequestBody,
  name: keyof LegacyRequestBody,
): string {
  const value = body[name];

  return typeof value === "string" ? value : "";
}

async function getRequestFormData(request: Request): Promise<FormData> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const body = (await request.json()) as Record<string, unknown>;
    const formData = new FormData();
    const shortcode =
      typeof body.shortcode === "string" ? body.shortcode : "";
    const formId = body.formId;
    const numericFormId =
      (typeof formId === "string" || typeof formId === "number") &&
      /^\d+$/.test(String(formId));

    if (
      numericFormId &&
      !isHardcodedContactFormHash(extractContactFormHash(shortcode))
    ) {
      Object.entries(body).forEach(([name, value]) => {
        appendJsonValue(formData, name, value);
      });

      return formData;
    }

    const legacyBody = body as LegacyRequestBody;

    formData.append("id", getLegacyValue(legacyBody, "id"));
    formData.append("shortcode", getLegacyValue(legacyBody, "shortcode"));
    formData.append("your-name", getLegacyValue(legacyBody, "name"));
    formData.append("your-email", getLegacyValue(legacyBody, "email"));
    formData.append("your-subject", getLegacyValue(legacyBody, "subject"));
    formData.append("your-role", getLegacyValue(legacyBody, "role"));
    formData.append(
      "your-organization",
      getLegacyValue(legacyBody, "organization"),
    );
    formData.append("your-message", getLegacyValue(legacyBody, "message"));
    formData.append(
      "_wpcf7_recaptcha_response",
      getLegacyValue(legacyBody, "_wpcf7_recaptcha_response"),
    );

    return formData;
  }

  return request.formData();
}

export async function POST(request: Request) {
  try {
    const requestFormData = await getRequestFormData(request);
    const shortcode = getValue(requestFormData, "shortcode");
    const isAboutUs = isAboutUsShortcode(shortcode);
    const isArtists = isArtistsShortcode(shortcode);
    const formId = getValue(requestFormData, "formId");
    const isDynamic =
      !isHardcodedContactFormHash(extractContactFormHash(shortcode)) &&
      /^\d+$/.test(formId);
    const config = isDynamic
      ? {
          contactFormId: formId,
          unitTag: `wpcf7-f${formId}-p0-o1`,
        }
      : isAboutUs
        ? aboutUsFormConfig
        : isArtists
          ? artistsFormConfig
          : generalFormConfig;

    const formData = new FormData();

    formData.append("_wpcf7", config.contactFormId);
    formData.append("_wpcf7_version", "6.1.2");
    formData.append("_wpcf7_locale", "en_US");
    formData.append("_wpcf7_unit_tag", config.unitTag);
    formData.append("_wpcf7_container_post", "0");

    if (isDynamic) {
      for (const [name, value] of requestFormData.entries()) {
        if (name !== "id" && name !== "shortcode" && name !== "formId") {
          formData.append(name, value);
        }
      }
      if (!formData.has("_wpcf7_recaptcha_response")) {
        formData.append("_wpcf7_recaptcha_response", "");
      }
    } else {
      formData.append("your-name", getValue(requestFormData, "your-name"));
      formData.append("your-email", getValue(requestFormData, "your-email"));
      formData.append("your-message", getValue(requestFormData, "your-message"));
      formData.append(
        "_wpcf7_recaptcha_response",
        getValue(requestFormData, "_wpcf7_recaptcha_response"),
      );

      if (isAboutUs) {
        const upload = requestFormData.get("file-291");

        formData.append("your-role", getValue(requestFormData, "your-role"));

        if (upload instanceof File && upload.size > 0) {
          formData.append("file-291", upload);
        }
      } else if (isArtists) {
        formData.append("your-role", getValue(requestFormData, "your-role"));
        formData.append(
          "your-organization",
          getValue(requestFormData, "your-organization"),
        );
      } else {
        formData.append(
          "your-subject",
          getValue(requestFormData, "your-subject"),
        );
      }
    }

    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientIp =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip")?.trim() ||
      "";

    const wpUrl = `${process.env.WORDPRESS_URL}/wp-json/contact-form-7/v1/contact-forms/${config.contactFormId}/feedback`;
    const wpHeaders = {
      Accept: "application/json",
      "X-Client-Ip": clientIp,
      "User-Agent": request.headers.get("user-agent") ?? "",
      Referer: request.headers.get("referer") ?? "",
      "X-Form-Proxy-Secret": process.env.FORM_PROXY_SECRET ?? "",
    };

    console.log("CF7 DEBUG -> URL:", wpUrl);
    console.log("CF7 DEBUG -> headers:", {
      ...wpHeaders,
      "X-Form-Proxy-Secret": wpHeaders["X-Form-Proxy-Secret"]
        ? "***set***"
        : "EMPTY",
    });
    console.log(
      "CF7 DEBUG -> fields:",
      [...formData.entries()].map(([key, value]) => {
        if (isDynamic) {
          return `${key}=<redacted>`;
        }

        return typeof value === "string"
          ? `${key}=${
              key === "_wpcf7_recaptcha_response"
                ? `${value.slice(0, 20)}... (${value.length} chars)`
                : value
            }`
          : `${key}=<file ${value.name}, ${value.size} bytes>`;
      }),
    );

    const startedAt = Date.now();
    const response = await fetch(wpUrl, {
      method: "POST",
      body: formData,
      headers: wpHeaders,
      signal: AbortSignal.timeout(30000),
    });

    const rawBody = await response.text();

    console.log(
      `CF7 DEBUG <- status ${response.status} in ${Date.now() - startedAt} ms:`,
      rawBody.slice(0, 1000),
    );

    const data = JSON.parse(rawBody);

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    console.error("CONTACT FORM ERROR:", error);

    return NextResponse.json(
      {
        status: "error",
        message:
          "There was an error trying to send your message. Please try again later.",
      },
      { status: 500 },
    );
  }
}
