"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button/Button";
import styles from "./AddToCalendar.module.scss";
import { spaceGrotesk } from "@/app/fonts";
export type AddToCalendarEvent = {
  title: string | null;
  start: string | null;
  end: string | null;
  description?: string | null;
  location?: string | null;
  url?: string | null;
};

const NEXT_HOSTNAME =
  process.env.NEXT_HOSTNAME || "next.lizaland.de"; 

type AddToCalendarProps = {
  event: AddToCalendarEvent;
  timezone?: string | null;
};

type LocalDateTime = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
};

type CalendarOption =
  | "apple"
  | "google"
  | "ical"
  | "ms365"
  | "teams"
  | "outlookcom"
  | "yahoo";

const CALENDAR_OPTIONS: { id: CalendarOption; label: string }[] = [
  { id: "apple", label: "Apple" },
  { id: "google", label: "Google" },
  { id: "ical", label: "iCal File" },
  { id: "ms365", label: "Microsoft 365" },
  { id: "teams", label: "Microsoft Teams" },
  { id: "outlookcom", label: "Outlook.com" },
  { id: "yahoo", label: "Yahoo" },
];

function parseWordPressDate(value: string | null): LocalDateTime | null {
  if (!value?.trim()) {
    return null;
  }

  // ISO format: 2026-10-30T15:00:00+00:00
  const isoDate = new Date(value);

  if (!Number.isNaN(isoDate.getTime())) {
    return {
      year: isoDate.getUTCFullYear(),
      month: isoDate.getUTCMonth() + 1,
      day: isoDate.getUTCDate(),
      hour: isoDate.getUTCHours(),
      minute: isoDate.getUTCMinutes(),
    };
  }

  // WordPress format: 30/10/2026 03:00 pm
  const match = value.trim().match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})\s*(am|pm)$/i,
  );

  if (!match) {
    return null;
  }

  const [, dayValue, monthValue, yearValue, hourValue, minuteValue, meridiem] =
    match;

  const day = Number(dayValue);
  const month = Number(monthValue);
  const year = Number(yearValue);
  const hour12 = Number(hourValue);
  const minute = Number(minuteValue);

  if (
    hour12 < 1 ||
    hour12 > 12 ||
    minute > 59 ||
    month < 1 ||
    month > 12 ||
    day < 1
  ) {
    return null;
  }

  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(0, 0, 0, 0);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  const hour =
    (hour12 % 12) + (meridiem.toLowerCase() === "pm" ? 12 : 0);

  return { year, month, day, hour, minute };
}

function toUtcTimestamp({
  year,
  month,
  day,
  hour,
  minute,
}: LocalDateTime): number {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hour, minute, 0, 0);
  return date.getTime();
}

function getZonedParts(
  timestamp: number,
  timezone: string,
): LocalDateTime | null {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(timestamp);
    const values = Object.fromEntries(
      parts.map((part) => [part.type, part.value]),
    );

    return {
      year: Number(values.year),
      month: Number(values.month),
      day: Number(values.day),
      hour: Number(values.hour),
      minute: Number(values.minute),
    };
  } catch {
    return null;
  }
}

function sameLocalTime(
  left: LocalDateTime,
  right: LocalDateTime,
): boolean {
  return (
    left.year === right.year &&
    left.month === right.month &&
    left.day === right.day &&
    left.hour === right.hour &&
    left.minute === right.minute
  );
}

function toZonedDate(
  value: string | null,
  timezone: string,
): Date | null {
  const localDate = parseWordPressDate(value);

  if (!localDate) {
    return null;
  }

  const localTimestamp = toUtcTimestamp(localDate);
  const fixedOffset = timezone.match(/^([+-])(\d{2}):?(\d{2})$/);

  if (fixedOffset) {
    const offsetHours = Number(fixedOffset[2]);
    const offsetMinutes = Number(fixedOffset[3]);

    if (
      offsetHours > 14 ||
      offsetMinutes > 59 ||
      (offsetHours === 14 && offsetMinutes !== 0)
    ) {
      return null;
    }

    const direction = fixedOffset[1] === "+" ? 1 : -1;
    const offset = direction * (offsetHours * 60 + offsetMinutes) * 60_000;
    return new Date(localTimestamp - offset);
  }

  const possibleOffsets = new Set<number>();

  for (let hours = -36; hours <= 36; hours += 6) {
    const sampleTimestamp = localTimestamp + hours * 60 * 60 * 1000;
    const zonedSample = getZonedParts(sampleTimestamp, timezone);

    if (zonedSample) {
      possibleOffsets.add(toUtcTimestamp(zonedSample) - sampleTimestamp);
    }
  }

  const candidates = [...possibleOffsets]
    .map((offset) => new Date(localTimestamp - offset))
    .filter((candidate) => {
      const zonedCandidate = getZonedParts(candidate.getTime(), timezone);
      return zonedCandidate && sameLocalTime(zonedCandidate, localDate);
    })
    .sort((left, right) => left.getTime() - right.getTime());

  return candidates[0] ?? null;
}

function formatUtcDate(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

function getSafeEventUrl(value: string | null | undefined): string | null {
  if (!value?.trim()) {
    return null;
  }

  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
}

function foldIcsLine(value: string): string {
  const segments: string[] = [];
  const encoder = new TextEncoder();
  let segment = "";
  let segmentBytes = 0;

  for (const character of value) {
    const characterBytes = encoder.encode(character).length;

    if (segmentBytes + characterBytes > 75) {
      segments.push(segment);
      segment = ` ${character}`;
      segmentBytes = 1 + characterBytes;
    } else {
      segment += character;
      segmentBytes += characterBytes;
    }
  }

  segments.push(segment);
  return segments.join("\r\n");
}

function createUid(): string {
  return `${crypto.randomUUID()}@${NEXT_HOSTNAME}`;
}

function buildIcs(
  event: AddToCalendarEvent,
  start: Date,
  end: Date,
  description: string,
  eventUrl: string | null,
): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lizaland//Add to Calendar//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${createUid()}`,
    `DTSTAMP:${formatUtcDate(new Date())}`,
    `DTSTART:${formatUtcDate(start)}`,
    `DTEND:${formatUtcDate(end)}`,
    `SUMMARY:${escapeIcsText(event.title?.trim() ?? "")}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(event.location?.trim() ?? "")}`,
    ...(eventUrl ? [`URL:${eventUrl}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.map(foldIcsLine).join("\r\n")}\r\n`;
}

function downloadIcs(content: string, title: string): void {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const filename =
    title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase() || "event";

  link.href = objectUrl;
  link.download = `${filename}.ics`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}

function openCalendarUrl(
  calendar: CalendarOption,
  event: AddToCalendarEvent,
  start: Date,
  end: Date,
  details: string,
  eventUrl: string | null,
): void {
  const startUtc = formatUtcDate(start);
  const endUtc = formatUtcDate(end);
  const params = new URLSearchParams();
  let baseUrl: string;

  switch (calendar) {
    case "google":
      baseUrl = "https://calendar.google.com/calendar/render";
      params.set("action", "TEMPLATE");
      params.set("text", event.title?.trim() ?? "");
      params.set("dates", `${startUtc}/${endUtc}`);
      params.set("details", details);
      params.set("location", event.location?.trim() ?? "");
      break;
    case "ms365":
    case "outlookcom":
      baseUrl =
        calendar === "ms365"
          ? "https://outlook.office.com/calendar/0/deeplink/compose"
          : "https://outlook.live.com/calendar/0/deeplink/compose";
      params.set("path", "/calendar/action/compose");
      params.set("rru", "addevent");
      params.set("subject", event.title?.trim() ?? "");
      params.set("startdt", start.toISOString());
      params.set("enddt", end.toISOString());
      params.set("body", details);
      params.set("location", event.location?.trim() ?? "");
      break;
    case "teams":
      baseUrl = "https://teams.microsoft.com/l/meeting/new";
      params.set("subject", event.title?.trim() ?? "");
      params.set("startTime", start.toISOString());
      params.set("endTime", end.toISOString());
      params.set("content", details);
      params.set("location", event.location?.trim() ?? "");
      break;
    case "yahoo":
      baseUrl = "https://calendar.yahoo.com/";
      params.set("v", "60");
      params.set("title", event.title?.trim() ?? "");
      params.set("st", startUtc);
      params.set("et", endUtc);
      params.set("desc", details);
      params.set("in_loc", event.location?.trim() ?? "");
      break;
    case "apple":
    case "ical":
      downloadIcs(
        buildIcs(event, start, end, details, eventUrl),
        event.title?.trim() ?? "event",
      );
      return;
  }

  window.open(`${baseUrl}?${params.toString()}`, "_blank", "noopener,noreferrer");
}

function CalendarIcon({ id }: { id: CalendarOption }) {
  switch (id) {
    case "apple":
      return (
        <svg viewBox="0 0 200 245.657" fill="currentColor" aria-hidden="true">
          <path d="M167.084 130.514c-.308-31.099 25.364-46.022 26.511-46.761-14.429-21.107-36.91-24.008-44.921-24.335-19.13-1.931-37.323 11.27-47.042 11.27-9.692 0-24.67-10.98-40.532-10.689-20.849.308-40.07 12.126-50.818 30.799-21.661 37.581-5.54 93.281 15.572 123.754 10.313 14.923 22.612 31.688 38.764 31.089 15.549-.612 21.433-10.073 40.242-10.073s24.086 10.073 40.546 9.751c16.737-.308 27.34-15.214 37.585-30.187 11.855-17.318 16.714-34.064 17.009-34.925-.372-.168-32.635-12.525-32.962-49.68l.045-.013zm-30.917-91.287C144.735 28.832 150.524 14.402 148.942 0c-12.344.503-27.313 8.228-36.176 18.609-7.956 9.216-14.906 23.904-13.047 38.011 13.786 1.075 27.862-7.004 36.434-17.376z" />
        </svg>
      );
    case "google":
      return (
        <svg viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z" />
          <path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z" />
          <path fill="#FBBC05" d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34A21.99 21.99 0 0 0 2 24c0 3.55.85 6.91 2.34 9.88l7.35-5.7z" />
          <path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z" />
        </svg>
      );
    case "ical":
      return (
        <svg viewBox="0 0 200 200.016" fill="currentColor" aria-hidden="true">
          <path d="M132.829 7.699c0-4.248 4.199-7.699 9.391-7.699s9.391 3.451 9.391 7.699v33.724c0 4.248-4.199 7.699-9.391 7.699s-9.391-3.451-9.391-7.699zM48.193 7.699C48.193 3.451 52.393 0 57.585 0s9.391 3.451 9.391 7.699v33.724c0 4.248-4.199 7.699-9.391 7.699s-9.391-3.451-9.391-7.699zM10.417 73.763h179.15V34.945c0-1.302-.537-2.49-1.4-3.369-.863-.863-2.051-1.4-3.369-1.4h-17.155c-2.881 0-5.208-2.327-5.208-5.208s2.327-5.208 5.208-5.208h17.171c4.183 0 7.975 1.709 10.726 4.46S200 30.762 200 34.945v149.869c0 4.183-1.709 7.975-4.46 10.726s-6.543 4.46-10.726 4.46H15.186c-4.183 0-7.975-1.709-10.726-4.46C1.709 192.79 0 188.997 0 184.814V34.945c0-4.183 1.709-7.975 4.46-10.726 2.751-2.751 6.543-4.46 10.726-4.46h18.343c2.881 0 5.208 2.327 5.208 5.208s-2.327 5.208-5.208 5.208H15.186c-1.302 0-2.49.537-3.369 1.4-.863.863-1.4 2.051-1.4 3.369zm179.167 10.433H10.417v100.618c0 1.302.537 2.49 1.4 3.369.879.863 2.067 1.4 3.369 1.4h169.629c1.302 0 2.49-.537 3.369-1.4.863-.879 1.4-2.067 1.4-3.369zM82.08 30.176c-2.881 0-5.208-2.327-5.208-5.208s2.327-5.208 5.208-5.208h34.977c2.881 0 5.208 2.327 5.208 5.208s-2.327 5.208-5.208 5.208z" />
        </svg>
      );
    case "ms365":
      return (
        <svg viewBox="0 0 200 239.766" fill="#eb3c00" aria-hidden="true">
          <path d="M200 219.785l-.021-.012V20.591L128.615 0 .322 48.172.016 192.257l43.78-17.134V57.943l84.819-20.279-.012 172.285L.088 192.257l128.515 47.456v.053l71.376-19.753v-.227z" />
        </svg>
      );
    case "teams":
      return (
        <svg viewBox="0 0 200 186.047" aria-hidden="true">
          <path fill="#5059c9" d="M195.349 39.535a20.93 20.93 0 1 1-41.86 0 20.93 20.93 0 1 1 41.86 0zm-55.847 30.233h51.66A8.84 8.84 0 0 1 200 78.605v47.056c0 17.938-14.541 32.479-32.479 32.479h-.154c-17.938.003-32.481-14.537-32.484-32.474v-51.279a4.62 4.62 0 0 1 4.619-4.619z" />
          <path fill="#7b83eb" d="M149.614 69.767H64.34c-4.823.119-8.637 4.122-8.526 8.944v53.67c-.673 28.941 22.223 52.957 51.163 53.665 28.94-.708 51.836-24.725 51.163-53.665v-53.67c.112-4.823-3.703-8.825-8.526-8.944zm-10.079-39.535a30.233 30.233 0 0 1-60.465 0 30.233 30.233 0 0 1 60.465 0z" />
          <path fill="#4d55bd" d="M8.526 41.86H93.8a8.53 8.53 0 0 1 8.526 8.526v85.274a8.53 8.53 0 0 1-8.526 8.526H8.526A8.53 8.53 0 0 1 0 135.66V50.386a8.53 8.53 0 0 1 8.526-8.526z" />
          <path fill="#fff" d="M73.6 74.316H56.553v46.419h-10.86V74.316H28.726v-9.005H73.6z" />
        </svg>
      );
    case "outlookcom":
      return (
        <svg viewBox="0 0 200 175" aria-hidden="true">
          <path fill="#0364b8" d="M178.725 0H71.275A8.775 8.775 0 0 0 62.5 8.775v9.975l60.563 18.75L187.5 18.75V8.775A8.775 8.775 0 0 0 178.725 0z" />
          <path fill="#28a8ea" d="M150 18.75h-43.75L93.619 37.5l12.631 18.75L150 93.75h37.5v-37.5z" />
          <path fill="#50d9ff" d="M150 18.75h37.5v37.5H150z" />
          <path fill="#0364b8" d="M150 93.75l-43.75-37.5H62.5v37.5l43.75 37.5 67.7 11.05z" />
          <path fill="#0078d4" d="M106.25 56.25v37.5H150v-37.5zM150 93.75v37.5h37.5v-37.5zm-87.5-75h43.75v37.5H62.5z" />
          <path fill="#064a8c" d="M62.5 93.75h43.75v37.5H62.5z" />
          <path fill="#1490df" d="M197.919 91.106l-67.857 38.638c-2.736 1.764-6.192 1.979-9.125.569l23.588 31.631 51.588 11.257c2.434-1.761 3.876-4.583 3.875-7.587V87.5c.001 1.488-.793 2.862-2.069 3.606z" />
          <path fill="#28a8ea" d="M51.455 90.721c-.733-.467-1.468-1.795-1.455-3.221v78.125c-.007 5.181 4.194 9.382 9.375 9.375h131.25c1.395-.015 2.614-.366 3.813-.813.638-.258 1.252-.652 1.687-.974z" />
          <path fill="#0078d4" d="M8.331 37.5h83.337A8.331 8.331 0 0 1 100 45.831v83.338a8.331 8.331 0 0 1-8.331 8.331H8.331A8.331 8.331 0 0 1 0 129.169V45.831A8.331 8.331 0 0 1 8.331 37.5z" />
          <path fill="#fff" d="M24.169 71.675a26.131 26.131 0 0 1 10.263-11.337 31.031 31.031 0 0 1 16.313-4.087 28.856 28.856 0 0 1 15.081 3.875 25.875 25.875 0 0 1 9.988 10.831 34.981 34.981 0 0 1 3.5 15.938 36.881 36.881 0 0 1-3.606 16.662 26.494 26.494 0 0 1-10.281 11.213 30 30 0 0 1-15.656 3.981 29.556 29.556 0 0 1-15.425-3.919 26.275 26.275 0 0 1-10.112-10.85 34.119 34.119 0 0 1-3.544-15.744 37.844 37.844 0 0 1 3.481-16.563zm10.938 26.613a16.975 16.975 0 0 0 5.769 7.463 15.069 15.069 0 0 0 9.019 2.719 15.831 15.831 0 0 0 9.631-2.806 16.269 16.269 0 0 0 5.606-7.481 28.913 28.913 0 0 0 1.787-10.406 31.644 31.644 0 0 0-1.687-10.538 16.681 16.681 0 0 0-5.413-7.75 14.919 14.919 0 0 0-9.544-2.956 15.581 15.581 0 0 0-9.231 2.744 17.131 17.131 0 0 0-5.9 7.519 29.85 29.85 0 0 0-.044 21.5z" />
        </svg>
      );
    case "yahoo":
      return (
        <svg viewBox="0 0 200 177.803" fill="#6001d2" aria-hidden="true">
          <path d="M0 43.284h38.144l22.211 56.822 22.5-56.822h37.135L64.071 177.803H26.694l15.308-35.645L.001 43.284zm163.235 45.403H121.64L158.558 0 200 .002zm-30.699 8.488c12.762 0 23.108 10.346 23.108 23.106s-10.345 23.106-23.108 23.106a23.11 23.11 0 0 1-23.104-23.106 23.11 23.11 0 0 1 23.104-23.106z" />
        </svg>
      );
  }
}

export function AddToCalendar({ event, timezone }: AddToCalendarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const title = event.title?.trim();

  const start = timezone ? toZonedDate(event.start, timezone) : null;
  const end = timezone ? toZonedDate(event.end, timezone) : null;
  const eventUrl = getSafeEventUrl(event.url);
  const details = [event.description?.trim(), eventUrl]
    .filter((value): value is string => Boolean(value))
    .join("\n\n");


  function closeDialog() {
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    dialogRef.current?.focus();

    function handleKeyDown(keyboardEvent: KeyboardEvent) {
      if (keyboardEvent.key === "Escape") {
        closeDialog();
        return;
      }

      if (keyboardEvent.key !== "Tab" || !dialogRef.current) {
        return;
      }

      const options =
        dialogRef.current.querySelectorAll<HTMLButtonElement>("button");
      const firstOption = options[0];
      const lastOption = options[options.length - 1];

      if (
        keyboardEvent.shiftKey &&
        (document.activeElement === firstOption ||
          document.activeElement === dialogRef.current)
      ) {
        keyboardEvent.preventDefault();
        lastOption?.focus();
      } else if (
        !keyboardEvent.shiftKey &&
        document.activeElement === lastOption
      ) {
        keyboardEvent.preventDefault();
        firstOption?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  if (!title || !start || !end || end <= start) {
    return null;
  }

  function handleCalendarClick(calendar: CalendarOption) {
    if (!title || !start || !end || end <= start) {
      return;
    }

    openCalendarUrl(calendar, event, start, end, details, eventUrl);
    closeDialog();
  }

  return (
    <div className={styles.root}>
      <Button
        ariaExpanded={isOpen}
        ariaHasPopup="dialog"
        buttonRef={triggerRef}
        className={styles.trigger}
        label="Add to Calendar"
        onClick={() => setIsOpen(true)}
        variant="primary"
      />

      {isOpen ? (
        <div
          className={styles.overlay}
          onClick={(clickEvent) => {
            
            if (clickEvent.target === clickEvent.currentTarget) {
              closeDialog();
            }
          }}
        >
          <div
            aria-labelledby={titleId}
            aria-modal="true"
            className={styles.popup}
            ref={dialogRef}
            role="dialog"
            tabIndex={-1}
          >
            <h2 className={styles.visuallyHidden} id={titleId}>
              Add to Calendar
            </h2>
            <div className={styles.options}>
              {CALENDAR_OPTIONS.map(({ id, label }) => (
                <button
                  key={id}
                  onClick={() => handleCalendarClick(id)}
                  type="button"
                >
                  <span className={styles.icon}>
                    <CalendarIcon id={id} />
                  </span>
                  <span className={`${spaceGrotesk.className}`}>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
