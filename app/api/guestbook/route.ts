import { NextResponse } from "next/server";
import { fail, rateLimited, serverError, tooLarge } from "@/lib/server/http";
import { getStore, type Avatar } from "@/lib/server/storage";
import { AVATAR_MAX_BYTES, validateGuest } from "@/lib/validation";
import type { GuestbookCreateResponse, GuestbookListResponse } from "@/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json<GuestbookListResponse>(await getStore().list(100));
  } catch (error) {
    return serverError(error);
  }
}

/** Trusts the file's leading bytes, not the MIME type the client claims. */
function sniff(b: Uint8Array): Pick<Avatar, "type" | "extension"> | null {
  const starts = (sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);
  if (starts([0x89, 0x50, 0x4e, 0x47])) return { type: "image/png", extension: "png" };
  if (starts([0xff, 0xd8, 0xff])) return { type: "image/jpeg", extension: "jpg" };
  if (starts([0x52, 0x49, 0x46, 0x46]) && starts([0x57, 0x45, 0x42, 0x50], 8))
    return { type: "image/webp", extension: "webp" };
  return null;
}

export async function POST(request: Request) {
  if (tooLarge(request, AVATAR_MAX_BYTES + 20_000)) return fail(413, "Upload is too large.");
  if (rateLimited(request, "guestbook")) return fail(429, "Too many comments. Try again in a minute.");

  const form = await request.formData().catch(() => null);
  if (!form) return fail(400, "Invalid request.");
  if (form.get("company")) return fail(400, "Invalid request."); // honeypot

  const { data, errors } = validateGuest({ name: form.get("name"), message: form.get("message") });

  let avatar: Avatar | null = null;
  const file = form.get("avatar");
  if (file instanceof File && file.size > 0) {
    if (file.size > AVATAR_MAX_BYTES) {
      errors.avatar = "Photo must be 1 MB or smaller.";
    } else {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const kind = sniff(bytes);
      if (kind) avatar = { bytes, ...kind };
      else errors.avatar = "Use a PNG, JPEG, or WebP image.";
    }
  }
  if (Object.keys(errors).length) return fail(422, "Please fix the highlighted fields.", errors);

  try {
    const entry = await getStore().addEntry(data.name, data.message, avatar);
    return NextResponse.json<GuestbookCreateResponse>({ entry }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
