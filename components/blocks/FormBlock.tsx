"use client";

import { type ChangeEvent, type FormEvent, useRef, useState } from "react";
import {
  extractContactFormHash,
  isHardcodedContactFormHash,
} from "@/lib/wordpress/form-utils";
import type { ContactFormData, ContactFormField } from "@/lib/wordpress/forms";
import type { FormBlockData } from "@/lib/wordpress/pages";
import styles from "./FormBlock.module.scss";

type FormBlockProps = {
  block: FormBlockData;
  cf7Form?: ContactFormData | null;
};

type FormValues = {
  name: string;
  email: string;
  subject: string;
  role: string;
  organization: string;
  file: File | null;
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

type Recaptcha = {
  ready: (callback: () => void) => void;
  execute: (
    siteKey: string,
    options: { action: string },
  ) => Promise<string>;
};

declare global {
  interface Window {
    grecaptcha?: Recaptcha;
  }
}

let recaptchaScriptPromise: Promise<void> | null = null;

const initialValues: FormValues = {
  name: "",
  email: "",
  subject: "",
  role: "Team member",
  organization: "",
  file: null,
  message: "",
};

const aboutUsRoleOptions = [
  "Team member",
  "Intern",
  "Volunteer",
  "Ambassador",
  "Partner",
];

const artistsRoleOptions = [
  "Press inquiry",
  "Artist inquiry",
  "Collaboration/research",
  "Something else",
];

const aboutUsFileTypes = [".jpg", ".png", ".pdf", ".doc", ".zip", ".txt"];
const maxAboutUsFileSize = 5 * 1024 * 1024;

function loadRecaptchaScript(siteKey: string): Promise<void> {
  if (window.grecaptcha) {
    return Promise.resolve();
  }

  if (!recaptchaScriptPromise) {
    recaptchaScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        recaptchaScriptPromise = null;
        reject(new Error("Unable to load reCAPTCHA. Please try again later."));
      };
      document.head.appendChild(script);
    });
  }

  return recaptchaScriptPromise;
}

async function getRecaptchaToken(): Promise<string | null> {
  const siteKey =
  process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "6LfGUEguAAAAAFRo2Jp0Wckubz6ExTLcEx7XLYIO";

  if (!siteKey) {
    return null;
  }

  await loadRecaptchaScript(siteKey);

  const recaptcha = window.grecaptcha;

  if (!recaptcha) {
    throw new Error("Unable to load reCAPTCHA. Please try again later.");
  }

  return new Promise((resolve, reject) => {
    recaptcha.ready(() => {
      recaptcha
        .execute(siteKey, { action: "contactform" })
        .then(resolve, reject);
    });
  });
}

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

function isAboutUsShortcode(shortcode: string | null): boolean {
  return shortcode?.includes('contact-form-7 id="6269305"') ?? false;
}

function isArtistsShortcode(shortcode: string | null): boolean {
  return shortcode?.includes('contact-form-7 id="b7ee74d"') ?? false;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateAboutUsForm(
  values: FormValues,
): Partial<Record<keyof FormValues, string>> {
  const fieldErrors: Partial<Record<keyof FormValues, string>> = {};

  if (!values.name.trim()) {
    fieldErrors.name = "Please fill out this field.";
  }

  if (!values.email.trim()) {
    fieldErrors.email = "Please fill out this field.";
  } else if (!isValidEmail(values.email)) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (values.file && values.file.size > maxAboutUsFileSize) {
    fieldErrors.file = "Please upload a file no larger than 5 MB.";
  }

  return fieldErrors;
}

function validateArtistsForm(
  values: FormValues,
): Partial<Record<keyof FormValues, string>> {
  const fieldErrors: Partial<Record<keyof FormValues, string>> = {};

  if (!values.name.trim()) {
    fieldErrors.name = "Please fill out this field.";
  }

  if (!values.email.trim()) {
    fieldErrors.email = "Please fill out this field.";
  } else if (!isValidEmail(values.email)) {
    fieldErrors.email = "Please enter a valid email address.";
  }

  if (!values.organization.trim()) {
    fieldErrors.organization = "Please fill out this field.";
  }

  return fieldErrors;
}

function getSelectedRole(values: FormValues, options: string[]): string {
  return options.includes(values.role) ? values.role : options[0];
}

async function submitFormBlock(
  values: FormValues,
  context: Pick<FormBlockData, "id" | "shortcode"> & {
    isAboutUs: boolean;
    isArtists: boolean;
  },
): Promise<SubmitResponse> {
  const formData = new FormData();

  formData.append("id", context.id ?? "");
  formData.append("shortcode", context.shortcode ?? "");
  formData.append("your-name", values.name);
  formData.append("your-email", values.email);
  formData.append("your-message", values.message);

  if (context.isAboutUs) {
    formData.append("your-role", getSelectedRole(values, aboutUsRoleOptions));

    if (values.file) {
      formData.append("file-291", values.file);
    }
  } else if (context.isArtists) {
    formData.append("your-role", getSelectedRole(values, artistsRoleOptions));
    formData.append("your-organization", values.organization);
  } else {
    formData.append("your-subject", values.subject);
  }

  const recaptchaToken = await getRecaptchaToken();

  if (recaptchaToken) {
    formData.append("_wpcf7_recaptcha_response", recaptchaToken);
  }

  const response = await fetch("/api/contact-form", {
    method: "POST",
    body: formData,
  });

  const data = (await response.json()) as SubmitResponse;

  if (!response.ok) {
    throw new Error(data.message || "Failed to send message");
  }

  return data;
}

type DynamicFieldValue = string | string[] | File | null;
type DynamicValues = Record<string, DynamicFieldValue>;

const supportedFieldTypes = new Set([
  "text",
  "email",
  "tel",
  "url",
  "number",
  "textarea",
  "select",
  "checkbox",
  "radio",
  "file",
  "acceptance",
]);

function isSupportedField(field: ContactFormField): boolean {
  return supportedFieldTypes.has(field.type);
}

function createInitialDynamicValues(fields: ContactFormField[]): DynamicValues {
  return Object.fromEntries(
    fields.filter(isSupportedField).map((field) => [
      field.name,
      field.type === "file"
        ? null
        : field.type === "checkbox" || field.type === "acceptance"
          ? []
          : "",
    ]),
  );
}

function DynamicContactForm({
  block,
  cf7Form,
}: {
  block: FormBlockData;
  cf7Form: ContactFormData;
}) {
  const [values, setValues] = useState<DynamicValues>(() =>
    createInitialDynamicValues(cf7Form.fields),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formMessage, setFormMessage] = useState("");
  const [formStatus, setFormStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const hasContent = Boolean(block.title || block.text);
  const className = [
    styles.formBlock,
    getModeClass(block.mode),
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  function setFieldValue(name: string, value: DynamicFieldValue) {
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setFormMessage("");
    setFormStatus("");
  }

  function toggleCheckbox(name: string, option: string, checked: boolean) {
    const currentValue = values[name];
    const currentOptions = Array.isArray(currentValue) ? currentValue : [];
    const nextOptions = checked
      ? [...currentOptions, option]
      : currentOptions.filter((value) => value !== option);

    setFieldValue(name, nextOptions);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setFormMessage("");
    setFormStatus("");
    setIsSubmitting(true);

    try {
      const fieldErrors: Record<string, string> = {};

      cf7Form.fields.filter(isSupportedField).forEach((field) => {
        if (!field.required) {
          return;
        }

        const value = values[field.name];
        const isEmpty = Array.isArray(value)
          ? value.length === 0
          : value === null || (typeof value === "string" && !value.trim());

        if (isEmpty) {
          fieldErrors[field.name] = "Please fill out this field.";
        }
      });

      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
        setFormStatus("validation_failed");
        return;
      }

      const formData = new FormData();
      formData.append("id", block.id ?? "");
      formData.append("shortcode", block.shortcode ?? "");
      formData.append("formId", String(cf7Form.id));

      cf7Form.fields.filter(isSupportedField).forEach((field) => {
        const value = values[field.name];

        if (Array.isArray(value)) {
          value.forEach((option) => formData.append(field.name, option));
        } else if (value instanceof File) {
          formData.append(field.name, value);
        } else if (typeof value === "string") {
          formData.append(field.name, value);
        }
      });

      const recaptchaToken = await getRecaptchaToken();

      if (recaptchaToken) {
        formData.append("_wpcf7_recaptcha_response", recaptchaToken);
      }

      const response = await fetch("/api/contact-form", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as SubmitResponse;

      if (!response.ok) {
        throw new Error(data.message || "Failed to send message");
      }

      const responseErrors: Record<string, string> = {};
      data.invalid_fields?.forEach((invalidField) => {
        responseErrors[invalidField.field] = invalidField.message;
      });

      if (Object.keys(responseErrors).length > 0) {
        setErrors(responseErrors);
      } else if (data.status === "mail_sent") {
        setValues(createInitialDynamicValues(cf7Form.fields));
        formRef.current?.reset();
      }

      setFormMessage(data.message || "");
      setFormStatus(
        data.status ??
          (Object.keys(responseErrors).length
            ? "validation_failed"
            : "mail_sent"),
      );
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
            <form
              className={styles.form}
              onSubmit={handleSubmit}
              noValidate
              ref={formRef}
            >
              {cf7Form.fields.filter(isSupportedField).map((field, index) => {
                const fieldId = `${block.id || "contact-form"}-field-${index}`;
                const errorId = `${fieldId}-error`;
                const visibleLabel = field.label?.trim() ?? "";
                const ariaLabel = visibleLabel
                  ? undefined
                  : field.placeholder || field.name;
                const fieldError = errors[field.name];
                const invalidClass = fieldError ? styles.invalid : "";
                const value = values[field.name];
                const stringValue = typeof value === "string" ? value : "";
                const options = field.options ?? [];

                if (field.type === "checkbox" || field.type === "acceptance") {
                  const checkboxOptions =
                    field.type === "acceptance"
                      ? [options[0] || visibleLabel]
                      : options.length
                        ? options
                        : [visibleLabel];
                  const hasChoiceLabel = Boolean(options.length || visibleLabel);

                  return (
                    <div className={styles.field} key={`${field.name}-${index}`}>
                      {checkboxOptions.length > 1 && visibleLabel ? (
                        <span className={styles.label}>{visibleLabel}</span>
                      ) : null}
                      {checkboxOptions.map((option, optionIndex) => (
                        <label
                          className={styles.choice}
                          key={`${option}-${optionIndex}`}
                        >
                          <input
                            aria-describedby={fieldError ? errorId : undefined}
                            aria-invalid={Boolean(fieldError)}
                            aria-label={
                              checkboxOptions.length === 1 && !hasChoiceLabel
                                ? ariaLabel
                                : undefined
                            }
                            checked={
                              Array.isArray(value) && value.includes(option)
                            }
                            className={`${styles.input} ${styles.choiceInput} ${invalidClass}`}
                            name={field.name}
                            onChange={(event) =>
                              toggleCheckbox(
                                field.name,
                                option,
                                event.target.checked,
                              )
                            }
                            required={Boolean(field.required)}
                            type="checkbox"
                          />
                          {hasChoiceLabel ? option : null}
                        </label>
                      ))}
                      {fieldError ? (
                        <span className={styles.error} id={errorId} role="alert">
                          {fieldError}
                        </span>
                      ) : null}
                    </div>
                  );
                }

                if (field.type === "radio") {
                  return (
                    <div
                      aria-label={ariaLabel}
                      className={styles.field}
                      key={`${field.name}-${index}`}
                      role="group"
                    >
                      {visibleLabel ? (
                        <span className={styles.label}>{visibleLabel}</span>
                      ) : null}
                      {options.map((option, optionIndex) => (
                        <label
                          className={styles.choice}
                          key={`${option}-${optionIndex}`}
                        >
                          <input
                            aria-describedby={fieldError ? errorId : undefined}
                            checked={value === option}
                            className={`${styles.input} ${styles.choiceInput} ${invalidClass}`}
                            name={field.name}
                            onChange={() => setFieldValue(field.name, option)}
                            required={Boolean(field.required)}
                            type="radio"
                            value={option}
                          />
                          {option}
                        </label>
                      ))}
                      {fieldError ? (
                        <span className={styles.error} id={errorId} role="alert">
                          {fieldError}
                        </span>
                      ) : null}
                    </div>
                  );
                }

                return (
                  <div className={styles.field} key={`${field.name}-${index}`}>
                    {visibleLabel ? (
                      <label className={styles.label} htmlFor={fieldId}>
                        {visibleLabel}
                      </label>
                    ) : null}
                    {field.type === "textarea" ? (
                      <textarea
                        aria-describedby={fieldError ? errorId : undefined}
                        aria-invalid={Boolean(fieldError)}
                        aria-label={ariaLabel}
                        className={`${styles.textarea} ${invalidClass}`}
                        id={fieldId}
                        name={field.name}
                        onChange={(event) =>
                          setFieldValue(field.name, event.target.value)
                        }
                        placeholder={field.placeholder ?? undefined}
                        required={Boolean(field.required)}
                        rows={5}
                        value={stringValue}
                      />
                    ) : field.type === "select" ? (
                      <select
                        aria-describedby={fieldError ? errorId : undefined}
                        aria-invalid={Boolean(fieldError)}
                        aria-label={ariaLabel}
                        className={`${styles.input} ${invalidClass}`}
                        id={fieldId}
                        name={field.name}
                        onChange={(event) =>
                          setFieldValue(field.name, event.target.value)
                        }
                        required={Boolean(field.required)}
                        value={stringValue}
                      >
                        <option value="">
                          {field.placeholder || "Select an option"}
                        </option>
                        {options.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : field.type === "file" ? (
                      <input
                        aria-describedby={fieldError ? errorId : undefined}
                        aria-invalid={Boolean(fieldError)}
                        aria-label={ariaLabel}
                        className={`${styles.input} ${styles.roleFile} ${invalidClass}`}
                        id={fieldId}
                        name={field.name}
                        onChange={(event) =>
                          setFieldValue(
                            field.name,
                            event.target.files?.[0] ?? null,
                          )
                        }
                        required={Boolean(field.required)}
                        type="file"
                      />
                    ) : (
                      <input
                        aria-describedby={fieldError ? errorId : undefined}
                        aria-invalid={Boolean(fieldError)}
                        aria-label={ariaLabel}
                        className={`${styles.input} ${invalidClass}`}
                        id={fieldId}
                        name={field.name}
                        onChange={(event) =>
                          setFieldValue(field.name, event.target.value)
                        }
                        placeholder={field.placeholder ?? undefined}
                        required={Boolean(field.required)}
                        type={field.type}
                        value={stringValue}
                      />
                    )}
                    {fieldError ? (
                      <span className={styles.error} id={errorId} role="alert">
                        {fieldError}
                      </span>
                    ) : null}
                  </div>
                );
              })}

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

export function FormBlock({ block, cf7Form }: FormBlockProps) {
  const hash = extractContactFormHash(block.shortcode);

  if (cf7Form && !isHardcodedContactFormHash(hash)) {
    return <DynamicContactForm block={block} cf7Form={cf7Form} />;
  }

  return <LegacyFormBlock block={block} />;
}

function LegacyFormBlock({ block }: Pick<FormBlockProps, "block">) {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<
    Partial<Record<keyof FormValues, string>>
  >({});
  const [formMessage, setFormMessage] = useState("");
  const [formStatus, setFormStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasContent = Boolean(block.title || block.text);
  const isAboutUs = isAboutUsShortcode(block.shortcode);
  const isArtists = isArtistsShortcode(block.shortcode);
  const roleOptions = isArtists ? artistsRoleOptions : aboutUsRoleOptions;
  const selectedRole = getSelectedRole(values, roleOptions);

  const className = [
    styles.formBlock,
    getModeClass(block.mode),
    block.nobottomspacing?.length ? styles.noBottomSpacing : "",
  ]
    .filter(Boolean)
    .join(" ");

  function handleChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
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

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    setValues((currentValues) => ({
      ...currentValues,
      file,
    }));

    if (errors.file) {
      setErrors((currentErrors) => ({
        ...currentErrors,
        file: undefined,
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
      if (isAboutUs) {
        const fieldErrors = validateAboutUsForm(values);

        if (Object.keys(fieldErrors).length > 0) {
          setErrors(fieldErrors);
          setIsSubmitting(false);
          return;
        }
      }

      if (isArtists) {
        const fieldErrors = validateArtistsForm(values);

        if (Object.keys(fieldErrors).length > 0) {
          setErrors(fieldErrors);
          setIsSubmitting(false);
          return;
        }
      }

      const data = await submitFormBlock(values, {
        id: block.id,
        shortcode: block.shortcode,
        isAboutUs,
        isArtists,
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

        if (invalidField.field === "your-role") {
          fieldErrors.role = invalidField.message;
        }

        if (invalidField.field === "your-organization") {
          fieldErrors.organization = invalidField.message;
        }

        if (invalidField.field === "file-291") {
          fieldErrors.file = invalidField.message;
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
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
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

              {isAboutUs || isArtists ? (
                <>
                  <div className={styles.field}>
                    <label
                      className={styles.label}
                      htmlFor={`${block.id}-role`}
                    >
                      {isArtists ? "Reason for contact*" : "Your Role"}
                    </label>

                    <select
                      className={`${styles.input} ${styles.roleSelect} ${
                        errors.role ? styles.invalid : ""
                      }`}
                      id={`${block.id}-role`}
                      name="role"
                      onChange={handleChange}
                      value={selectedRole}
                      aria-invalid={Boolean(errors.role)}
                      aria-describedby={
                        errors.role ? `${block.id}-role-error` : undefined
                      }
                    >
                      {roleOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>

                    {errors.role ? (
                      <span
                        className={styles.error}
                        id={`${block.id}-role-error`}
                        role="alert"
                      >
                        {errors.role}
                      </span>
                    ) : null}
                  </div>

                  {isArtists ? (
                    <div className={styles.field}>
                      <label
                        className={styles.label}
                        htmlFor={`${block.id}-organization`}
                      >
                        Affiliation
                      </label>

                      <input
                        className={`${styles.input} ${
                          errors.organization ? styles.invalid : ""
                        }`}
                        id={`${block.id}-organization`}
                        name="organization"
                        onChange={handleChange}
                        type="text"
                        value={values.organization}
                        aria-invalid={Boolean(errors.organization)}
                        aria-describedby={
                          errors.organization
                            ? `${block.id}-organization-error`
                            : undefined
                        }
                      />

                      {errors.organization ? (
                        <span
                          className={styles.error}
                          id={`${block.id}-organization-error`}
                          role="alert"
                        >
                          {errors.organization}
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    <div className={styles.field}>
                      <label
                        className={styles.label}
                        htmlFor={`${block.id}-file`}
                      >
                        Upload (CV/Portfolio/other)
                      </label>

                      <input
                        accept={aboutUsFileTypes.join(",")}
                        className={`${styles.input} ${styles.roleFile} ${
                          errors.file ? styles.invalid : ""
                        }`}
                        id={`${block.id}-file`}
                        name="file"
                        onChange={handleFileChange}
                        ref={fileInputRef}
                        type="file"
                        aria-invalid={Boolean(errors.file)}
                        aria-describedby={
                          errors.file ? `${block.id}-file-error` : undefined
                        }
                      />

                      {errors.file ? (
                        <span
                          className={styles.error}
                          id={`${block.id}-file-error`}
                          role="alert"
                        >
                          {errors.file}
                        </span>
                      ) : null}
                    </div>
                  )}
                </>
              ) : (
                <div className={styles.field}>
                  <label
                    className={styles.label}
                    htmlFor={`${block.id}-subject`}
                  >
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
              )}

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
                  {isSubmitting
                    ? "Sending..."
                    : isAboutUs || isArtists
                      ? "SEND"
                      : "Send"}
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
