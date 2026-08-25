"use client";

import { type ChangeEvent, type FormEvent, useState } from "react";
import type { FormBlockData } from "@/lib/wordpress/pages";
import styles from "./FormBlock.module.scss";

type FormBlockProps = {
  block: FormBlockData;
};

type FormValues = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type InvalidField = {
  field: string;
  message: string;
};

type SubmitResponse = {
  status?: string;
  message?: string;
  invalid_fields?: InvalidField[];
};

const initialValues: FormValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function hasOption(options: string[] | null, value: string): boolean {
  return (
    options?.some((option) =>
      option.toLowerCase().includes(value.toLowerCase()),
    ) ?? false
  );
}

function getModeClass(mode: string[] | null): string {
  if (hasOption(mode, "lightmode")) {
    return styles.light;
  }

  return styles.dark;
}

async function submitFormBlock(
  values: FormValues,
  context: Pick<FormBlockData, "id" | "shortcode">,
): Promise<SubmitResponse> {
  const response = await fetch("/api/contact-form", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: values.name,
      email: values.email,
      subject: values.subject,
      message: values.message,
      id: context.id,
      shortcode: context.shortcode,
    }),
  });

  const data = (await response.json()) as SubmitResponse;

  if (!response.ok) {
    throw new Error(data.message || "Failed to send message");
  }

  return data;
}

export function FormBlock({ block }: FormBlockProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormValues, string>>
  >({});
  const [formMessage, setFormMessage] = useState("");
  const [formStatus, setFormStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasContent = Boolean(block.title || block.text);

  const className = [
    styles.formBlock,
    getModeClass(block.mode),
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;

    setValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));

    if (name in errors) {
      setErrors((currentErrors) => ({
        ...currentErrors,
        [name]: undefined,
      }));
    }

    setFormMessage("");
    setFormStatus("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrors({});
    setFormMessage("");
    setFormStatus("");
    setIsSubmitting(true);

    try {
      const data = await submitFormBlock(values, {
        id: block.id,
        shortcode: block.shortcode,
      });

      const fieldErrors: Partial<Record<keyof FormValues, string>> = {};

      data.invalid_fields?.forEach((invalidField) => {
        if (invalidField.field === "your-name") {
          fieldErrors.name = invalidField.message;
        }

        if (invalidField.field === "your-email") {
          fieldErrors.email = invalidField.message;
        }

        if (invalidField.field === "your-subject") {
          fieldErrors.subject = invalidField.message;
        }

        if (invalidField.field === "your-message") {
          fieldErrors.message = invalidField.message;
        }
      });

      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
        setFormMessage(data.message || "");
        setFormStatus(data.status || "validation_failed");
        return;
      }

      setValues(initialValues);
      setFormMessage(data.message || "");
      setFormStatus(data.status || "mail_sent");
    } catch (error) {
      setFormMessage(
        error instanceof Error
          ? error.message
          : "There was an error trying to send your message. Please try again later.",
      );
      setFormStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!hasContent && !block.shortcode) {
    return null;
  }

  return (
    <section className={className} id={block.id || undefined}>
      <div className={styles.inner}>
        <div className={styles.grid}>
          <div className={`${styles.formShell} ${getModeClass(block.mode)}`}>
            <form className={styles.form} onSubmit={handleSubmit} noValidate>
              <div className={styles.field}>
                <label className={styles.label} htmlFor={`${block.id}-name`}>
                  Name *
                </label>

                <input
                  className={`${styles.input} ${
                    errors.name ? styles.invalid : ""
                  }`}
                  id={`${block.id}-name`}
                  name="name"
                  onChange={handleChange}
                  type="text"
                  value={values.name}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? `${block.id}-name-error` : undefined
                  }
                />

                {errors.name ? (
                  <span
                    className={styles.error}
                    id={`${block.id}-name-error`}
                    role="alert"
                  >
                    {errors.name}
                  </span>
                ) : null}
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor={`${block.id}-email`}>
                  Email *
                </label>

                <input
                  className={`${styles.input} ${
                    errors.email ? styles.invalid : ""
                  }`}
                  id={`${block.id}-email`}
                  name="email"
                  onChange={handleChange}
                  type="email"
                  value={values.email}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? `${block.id}-email-error` : undefined
                  }
                />

                {errors.email ? (
                  <span
                    className={styles.error}
                    id={`${block.id}-email-error`}
                    role="alert"
                  >
                    {errors.email}
                  </span>
                ) : null}
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor={`${block.id}-subject`}>
                  Subject *
                </label>

                <input
                  className={`${styles.input} ${
                    errors.subject ? styles.invalid : ""
                  }`}
                  id={`${block.id}-subject`}
                  name="subject"
                  onChange={handleChange}
                  type="text"
                  value={values.subject}
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={
                    errors.subject ? `${block.id}-subject-error` : undefined
                  }
                />

                {errors.subject ? (
                  <span
                    className={styles.error}
                    id={`${block.id}-subject-error`}
                    role="alert"
                  >
                    {errors.subject}
                  </span>
                ) : null}
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor={`${block.id}-message`}>
                  Message
                </label>

                <textarea
                  className={`${styles.textarea} ${
                    errors.message ? styles.invalid : ""
                  }`}
                  id={`${block.id}-message`}
                  name="message"
                  onChange={handleChange}
                  rows={5}
                  value={values.message}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? `${block.id}-message-error` : undefined
                  }
                />

                {errors.message ? (
                  <span
                    className={styles.error}
                    id={`${block.id}-message-error`}
                    role="alert"
                  >
                    {errors.message}
                  </span>
                ) : null}
              </div>

              {formMessage ? (
                <div
                  className={`${styles.formMessage} ${
                    formStatus === "mail_sent" ? styles.success : styles.failure
                  }`}
                  role="alert"
                >
                  {formMessage}
                </div>
              ) : null}

              <div className={styles.actions}>
                <button
                  className={styles.submit}
                  disabled={isSubmitting}
                  type="submit"
                >
                  {isSubmitting ? "Sending..." : "Send"}
                </button>
              </div>
            </form>
          </div>

          {hasContent ? (
            <div className={styles.content}>
              {block.title ? (
                <h2
                  className={styles.title}
                  dangerouslySetInnerHTML={{ __html: block.title }}
                />
              ) : null}

              {block.text ? (
                <div
                  className={styles.text}
                  dangerouslySetInnerHTML={{ __html: block.text }}
                />
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
