// Shared by the browser forms and the API routes, so both enforce the same rules.
import type { ContactPayload, FieldErrors } from "@/types";

export const LIMITS = { name: 60, email: 254, contactMessage: 2000, guestMessage: 500 } as const;
export const AVATAR_MAX_BYTES = 1024 * 1024;
export const AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];

// Control characters (except newline) and bidirectional overrides.
const UNSAFE = /[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B\u202A-\u202E\u2066-\u2069\uFEFF]/g;

/**
 * Normalises plain text. It deliberately does not HTML-encode: React escapes on
 * output, and encoding here would show visitors literal "&amp;" sequences.
 * If you ever render these values as raw HTML (e.g. in an email), escape there.
 */
export function cleanText(value: unknown, multiline = false): string {
  if (typeof value !== "string") return "";
  const text = value.normalize("NFC").replace(/\r\n?/g, "\n").replace(UNSAFE, "");
  return multiline
    ? text.replace(/\n{3,}/g, "\n\n").trim()
    : text.replace(/\s+/g, " ").trim();
}

function checkLength(value: string, max: number, label: string) {
  if (!value) return `${label} is required.`;
  if (value.length > max) return `${label} must be ${max} characters or fewer.`;
  return undefined;
}

function prune(errors: FieldErrors): FieldErrors {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v));
}

export function validateContact(input: Partial<ContactPayload>) {
  const data = {
    name: cleanText(input.name),
    email: cleanText(input.email),
    message: cleanText(input.message, true),
  };
  const errors = prune({
    name: checkLength(data.name, LIMITS.name, "Name"),
    email:
      checkLength(data.email, LIMITS.email, "Email") ??
      (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ? undefined : "Enter a valid email address."),
    message: checkLength(data.message, LIMITS.contactMessage, "Message"),
  });
  return { data, errors };
}

export function validateGuest(input: { name?: unknown; message?: unknown }) {
  const data = { name: cleanText(input.name), message: cleanText(input.message, true) };
  const errors = prune({
    name: checkLength(data.name, LIMITS.name, "Name"),
    message: checkLength(data.message, LIMITS.guestMessage, "Message"),
  });
  return { data, errors };
}
