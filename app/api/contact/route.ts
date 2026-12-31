import { NextResponse } from "next/server";
import { fail, rateLimited, serverError, tooLarge } from "@/lib/server/http";
import { getStore } from "@/lib/server/storage";
import { validateContact } from "@/lib/validation";
import type { ContactPayload } from "@/types";

export async function POST(request: Request) {
  if (tooLarge(request, 20_000)) return fail(413, "Message is too large.");
  if (rateLimited(request, "contact")) return fail(429, "Too many messages. Try again in a minute.");

  const body = (await request.json().catch(() => null)) as Partial<ContactPayload> | null;
  if (!body || typeof body !== "object") return fail(400, "Invalid request.");
  if (body.company) return NextResponse.json({ ok: true }); // honeypot

  const { data, errors } = validateContact(body);
  if (Object.keys(errors).length) return fail(422, "Please fix the highlighted fields.", errors);

  try {
    await getStore().addContact(data.name, data.email, data.message);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return serverError(error);
  }
}
