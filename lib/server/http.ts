import "server-only";
import { NextResponse } from "next/server";
import { StorageNotConfigured } from "./storage";
import type { ApiError, FieldErrors } from "@/types";

export function fail(status: number, error: string, fields?: FieldErrors) {
  return NextResponse.json<ApiError>({ error, fields }, { status });
}

export function serverError(error: unknown) {
  console.error(error);
  return error instanceof StorageNotConfigured
    ? fail(503, "This form is not set up yet.")
    : fail(500, "Something went wrong. Please try again.");
}

// Best-effort limit per server instance. Use a shared store or your host's
// firewall rules if you attract real spam.
const hits = new Map<string, number[]>();

export function rateLimited(request: Request, scope: string, max = 5, windowMs = 60_000) {
  const ip =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "local";
  const key = `${scope}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.size > 5000) hits.clear();
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  hits.set(key, [...recent, now]);
  return false;
}

/** Rejects oversized bodies before they are parsed. */
export function tooLarge(request: Request, maxBytes: number) {
  return Number(request.headers.get("content-length") ?? 0) > maxBytes;
}
