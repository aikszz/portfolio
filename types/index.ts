export type SectionId = "home" | "about" | "journey" | "portfolio" | "contact";
export type SurfaceTheme = "dark" | "light";
export type CategoryId = "projects" | "certificates" | "awards";

export interface NavItem {
  id: SectionId;
  label: string;
}

export interface Profile {
  name: string;
  greeting: string;
  headline: string;
  summary: string;
  heroTitle: [string, string];
  heroKicker: string;
  cvUrl: string;
}

export interface MediaSlots {
  brandLogo: string;
  heroBackground: string;
  heroCutout: string;
  portraitCutout: string;
}

export interface TimelineEntry {
  id: string;
  title: string;
  organization: string;
  period: string;
  description: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  thumbnail: string;
  imageAlt: string;
  /** Optional live site, repository, or credential verification link. */
  externalUrl?: string;
}

export interface Category {
  id: CategoryId;
  label: string;
  actionLabel: string;
  items: PortfolioItem[];
}

export interface CollagePhoto {
  id: string;
  src: string;
  alt: string;
  tilt: number;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: "github" | "linkedin" | "mail" | "website";
}

/* ---------- API payloads ---------- */

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  /** Honeypot: real visitors never fill this. */
  company?: string;
}

export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  avatar_url: string | null;
  created_at: string;
}

export interface GuestbookListResponse {
  entries: GuestbookEntry[];
  total: number;
  mode: "mock" | "supabase";
}

export interface GuestbookCreateResponse {
  entry: GuestbookEntry;
}

export type FieldErrors = Partial<Record<"name" | "email" | "message" | "avatar", string>>;

export interface ApiError {
  error: string;
  fields?: FieldErrors;
}
