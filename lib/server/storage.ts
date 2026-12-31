import "server-only";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { GuestbookEntry, GuestbookListResponse } from "@/types";

export interface Avatar {
  bytes: Uint8Array;
  type: string;
  extension: string;
}

export interface Store {
  list(limit: number): Promise<GuestbookListResponse>;
  addEntry(name: string, message: string, avatar: Avatar | null): Promise<GuestbookEntry>;
  addContact(name: string, email: string, message: string): Promise<void>;
}

export class StorageNotConfigured extends Error {}

/* ---------- mock: in memory, resets when the server restarts ---------- */

const memory = globalThis as typeof globalThis & { __guestbook?: GuestbookEntry[] };

const mockStore: Store = {
  async list(limit) {
    const all = (memory.__guestbook ??= [
      {
        id: "seed-1",
        name: "Sample Visitor",
        message: "This is a sample comment shown in mock mode.",
        avatar_url: null,
        created_at: "2026-01-01T00:00:00.000Z",
      },
    ]);
    return { entries: all.slice(0, limit), total: all.length, mode: "mock" };
  },
  async addEntry(name, message, avatar) {
    await this.list(1);
    const entry: GuestbookEntry = {
      id: randomUUID(),
      name,
      message,
      avatar_url: avatar ? `data:${avatar.type};base64,${Buffer.from(avatar.bytes).toString("base64")}` : null,
      created_at: new Date().toISOString(),
    };
    memory.__guestbook!.unshift(entry);
    memory.__guestbook!.length = Math.min(memory.__guestbook!.length, 100);
    return entry;
  },
  async addContact(name) {
    console.info(`[mock] contact message received from ${name}; it is not saved.`);
  },
};

/* ---------- Supabase ---------- */

const COLUMNS = "id, name, message, avatar_url, created_at";

function supabaseStore(url: string, key: string): Store {
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return {
    async list(limit) {
      const { data, error, count } = await db
        .from("guestbook")
        .select(COLUMNS, { count: "exact" })
        .eq("is_hidden", false)
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return { entries: data as GuestbookEntry[], total: count ?? data.length, mode: "supabase" };
    },
    async addEntry(name, message, avatar) {
      let path: string | null = null;
      let avatar_url: string | null = null;
      if (avatar) {
        path = `${randomUUID()}.${avatar.extension}`;
        const upload = await db.storage.from("avatars").upload(path, avatar.bytes, { contentType: avatar.type });
        if (upload.error) throw upload.error;
        avatar_url = db.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      }
      const { data, error } = await db.from("guestbook").insert({ name, message, avatar_url }).select(COLUMNS).single();
      if (error) {
        if (path) await db.storage.from("avatars").remove([path]);
        throw error;
      }
      return data as GuestbookEntry;
    },
    async addContact(name, email, message) {
      const { error } = await db.from("contact_messages").insert({ name, email, message });
      if (error) throw error;
    },
  };
}

export function getStore(): Store {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (url && key) return supabaseStore(url, key);
  if (url || key) throw new StorageNotConfigured("Set both SUPABASE_URL and SUPABASE_SECRET_KEY.");
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_MOCK !== "true") {
    throw new StorageNotConfigured("Supabase is not configured and ALLOW_MOCK is not true.");
  }
  return mockStore;
}
