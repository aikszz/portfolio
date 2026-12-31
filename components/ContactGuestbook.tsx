"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Loader2, Send } from "lucide-react";
import SocialIcon from "./SocialIcon";
import { profile, socials } from "@/data/portfolio";
import { AVATAR_TYPES, LIMITS, validateContact, validateGuest } from "@/lib/validation";
import type { ApiError, FieldErrors, GuestbookCreateResponse, GuestbookEntry, GuestbookListResponse } from "@/types";

type Status = { kind: "idle" | "loading" } | { kind: "success" | "error"; text: string };

async function readError(response: Response): Promise<ApiError> {
  return response.json().catch(() => ({ error: "Something went wrong. Please try again." }));
}

interface FieldProps {
  id: string;
  name: string;
  label: string;
  error?: string;
  maxLength: number;
  type?: string;
  rows?: number;
  autoComplete?: string;
}

function Field({ id, label, error, rows, ...props }: FieldProps) {
  const shared = {
    id,
    className: "field",
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : undefined,
    ...props,
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      {rows ? <textarea rows={rows} data-lenis-prevent {...shared} /> : <input {...shared} />}
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}

/** Off-screen field that only bots fill in. */
function Honeypot() {
  return <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />;
}

function StatusLine({ status }: { status: Status }) {
  return (
    <p role="status" aria-live="polite" className={`text-sm ${status.kind === "error" ? "text-danger" : "text-ok"}`}>
      {"text" in status ? status.text : ""}
    </p>
  );
}

function SubmitButton({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-on-accent disabled:opacity-60">
      {loading ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <Send size={16} aria-hidden />}
      {loading ? "Sending…" : children}
    </button>
  );
}

function ContactForm() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const { errors: found } = validateContact(values);
    setErrors(found);
    if (Object.keys(found).length) return setStatus({ kind: "idle" });

    setStatus({ kind: "loading" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        const problem = await readError(response);
        setErrors(problem.fields ?? {});
        return setStatus({ kind: "error", text: problem.error });
      }
      form.reset();
      setStatus({ kind: "success", text: "Thanks! Your message was sent." });
    } catch {
      setStatus({ kind: "error", text: "Network error. Check your connection and try again." });
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Honeypot />
      <Field id="contact-name" name="name" label="Name" autoComplete="name" maxLength={LIMITS.name} error={errors.name} />
      <Field id="contact-email" name="email" label="Email" type="email" autoComplete="email" maxLength={LIMITS.email} error={errors.email} />
      <Field id="contact-message" name="message" label="Message" rows={5} maxLength={LIMITS.contactMessage} error={errors.message} />
      <SubmitButton loading={status.kind === "loading"}>Send message</SubmitButton>
      <StatusLine status={status} />
    </form>
  );
}

/** Center-crops to a 256px JPEG, which also drops EXIF data such as GPS. */
async function shrinkImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, 256, 256);
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob) throw new Error("Could not process image");
  return new File([blob], "avatar.jpg", { type: "image/jpeg" });
}

function Guestbook() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [mock, setMock] = useState(false);
  const [load, setLoad] = useState<"loading" | "ready" | "error">("loading");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [fileName, setFileName] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const latestRequest = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++latestRequest.current;
    try {
      const response = await fetch("/api/guestbook", { cache: "no-store" });
      if (!response.ok) throw new Error();
      const data = (await response.json()) as GuestbookListResponse;
      if (request !== latestRequest.current) return; // a newer update won
      setEntries(data.entries);
      setTotal(data.total);
      setMock(data.mode === "mock");
      setLoad("ready");
    } catch {
      setLoad((current) => (current === "ready" ? current : "error"));
    }
  }, []);

  // "Live": poll while the tab is visible.
  useEffect(() => {
    refresh();
    const timer = setInterval(() => document.visibilityState === "visible" && refresh(), 15_000);
    return () => clearInterval(timer);
  }, [refresh]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const body = new FormData(form);
    const { errors: found } = validateGuest({ name: body.get("name"), message: body.get("message") });
    const file = body.get("avatar");
    const hasFile = file instanceof File && file.size > 0;
    if (hasFile && !AVATAR_TYPES.includes(file.type)) found.avatar = "Use a PNG, JPEG, or WebP image.";
    setErrors(found);
    if (Object.keys(found).length) return setStatus({ kind: "idle" });

    setStatus({ kind: "loading" });
    if (hasFile) {
      try {
        body.set("avatar", await shrinkImage(file));
      } catch {
        setErrors({ avatar: "That image could not be read." });
        return setStatus({ kind: "idle" });
      }
    }
    try {
      const response = await fetch("/api/guestbook", { method: "POST", body });
      if (!response.ok) {
        const problem = await readError(response);
        setErrors(problem.fields ?? {});
        return setStatus({ kind: "error", text: problem.error });
      }
      const { entry } = (await response.json()) as GuestbookCreateResponse;
      latestRequest.current++; // ignore polls started before this post
      setEntries((current) => [entry, ...current]);
      setTotal((current) => current + 1);
      setLoad("ready");
      form.reset();
      setFileName("");
      list.current?.scrollTo({ top: 0 });
      setStatus({ kind: "success", text: "Your comment is live." });
    } catch {
      setStatus({ kind: "error", text: "Network error. Check your connection and try again." });
    }
  };

  return (
    <div className="rounded-3xl border border-line bg-raised p-5 sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-2xl font-bold">Guestbook</h3>
        <p className="text-sm text-muted" data-testid="comment-count">
          {load === "ready" ? `${total} ${total === 1 ? "comment" : "comments"}` : ""}
        </p>
      </div>
      {mock && <p className="mt-1 text-xs text-muted">Demo mode: comments reset when the server restarts.</p>}

      <form onSubmit={submit} noValidate className="mt-5 space-y-3">
        <Honeypot />
        <Field id="guest-name" name="name" label="Your name" autoComplete="nickname" maxLength={LIMITS.name} error={errors.name} />
        <Field id="guest-message" name="message" label="Comment" rows={2} maxLength={LIMITS.guestMessage} error={errors.message} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-4 py-2 text-sm has-focus-visible:outline-2 has-focus-visible:outline-accent">
            <ImagePlus size={16} aria-hidden />
            <span className="max-w-40 truncate">{fileName || "Add photo (optional)"}</span>
            <input
              type="file"
              name="avatar"
              accept={AVATAR_TYPES.join(",")}
              className="sr-only"
              onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
            />
          </label>
          <SubmitButton loading={status.kind === "loading"}>Post comment</SubmitButton>
        </div>
        {errors.avatar && <p className="text-sm text-danger">{errors.avatar}</p>}
        <StatusLine status={status} />
      </form>

      {load === "loading" && <p className="mt-6 text-sm text-muted">Loading comments…</p>}
      {load === "error" && (
        <p className="mt-6 text-sm text-danger">
          Comments could not be loaded. <button type="button" onClick={refresh} className="underline">Retry</button>
        </p>
      )}
      {load === "ready" && entries.length === 0 && <p className="mt-6 text-sm text-muted">No comments yet. Be the first.</p>}

      <ul ref={list} data-lenis-prevent tabIndex={0} aria-label="Comments, newest first" className="mt-4 max-h-[500px] space-y-3 overflow-y-auto overscroll-contain">
        <AnimatePresence initial={false}>
          {entries.map((entry) => (
            <motion.li key={entry.id} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex gap-3 rounded-2xl border border-line bg-surface p-4">
              {entry.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={entry.avatar_url} alt="" loading="lazy" className="h-10 w-10 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent font-bold text-on-accent" aria-hidden>
                  {Array.from(entry.name)[0]?.toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold">{entry.name}</p>
                <time dateTime={entry.created_at} className="text-xs text-muted">
                  {new Date(entry.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                </time>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm">{entry.message}</p>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

export default function ContactGuestbook() {
  return (
    <section id="contact" data-nav="contact" data-theme="dark" className="min-h-screen bg-surface px-5 py-28">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-12 font-display text-4xl font-bold sm:text-5xl">Let&apos;s talk</h2>
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <ContactForm />
            <ul className="mt-8 flex flex-wrap gap-3">
  {socials.map((social) => (
    <li key={social.label}>
      <a
        href={social.href}
        target={social.href.startsWith("http") ? "_blank" : undefined}
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2.5 text-sm font-medium transition-transform hover:-translate-y-1 hover:text-accent"
      >
        <SocialIcon icon={social.icon} />
        {social.label}
      </a>
    </li>
  ))}
</ul>
          </div>
          <Guestbook />
        </div>
        <footer className="mt-24 border-t border-line pt-8 text-sm text-muted">
          © {new Date().getFullYear()} {profile.name}
        </footer>
      </div>
    </section>
  );
}
