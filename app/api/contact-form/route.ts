import { NextResponse } from "next/server";

type RequestBody = {
  name: string;
  email: string;
  subject: string;
  message: string;
  id?: string;
  shortcode?: string | null;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RequestBody;

    const formData = new FormData();

    formData.append("_wpcf7", "3758");
    formData.append("_wpcf7_version", "6.1.2");
    formData.append("_wpcf7_locale", "en_US");
    formData.append("_wpcf7_unit_tag", "wpcf7-f3758-p0-o1");
    formData.append("_wpcf7_container_post", "0");

    formData.append("your-name", body.name);
    formData.append("your-email", body.email);
    formData.append("your-subject", body.subject);
    formData.append("your-message", body.message);

    const response = await fetch(
      `${process.env.WORDPRESS_URL}/wp-json/contact-form-7/v1/contact-forms/3758/feedback`,
      {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      },
    );

    const data = await response.json();

    console.log("CF7 RESPONSE:", data);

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
