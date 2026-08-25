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
): Promise<void> {
  void values;
  void context;
}

export function FormBlock({ block }: FormBlockProps) {
  const [values, setValues] = useState<FormValues>(initialValues);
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
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);

    try {
      await submitFormBlock(values, {
        id: block.id,
        shortcode: block.shortcode,
      });
      setValues(initialValues);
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
            <form className={styles.form} onSubmit={handleSubmit}>
              <label className={styles.field}>
                <span className={styles.label}>Name *</span>
                <input
                  className={styles.input}
                  name="name"
                  onChange={handleChange}
                  required
                  type="text"
                  value={values.name}
                />
              </label>

              <label className={styles.field}>
                <span className={styles.label}>Email *</span>
                <input
                  className={styles.input}
                  name="email"
                  onChange={handleChange}
                  required
                  type="email"
                  value={values.email}
                />
              </label>

              <label className={styles.field}>
                <span className={styles.label}>Subject *</span>
                <input
                  className={styles.input}
                  name="subject"
                  onChange={handleChange}
                  required
                  type="text"
                  value={values.subject}
                />
              </label>

              <label className={styles.field}>
                <span className={styles.label}>Message</span>
                <textarea
                  className={styles.textarea}
                  name="message"
                  onChange={handleChange}
                  rows={5}
                  value={values.message}
                />
              </label>

              <div className={styles.actions}>
                <button
                  className={styles.submit}
                  disabled={isSubmitting}
                  type="submit"
                >
                  Send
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
