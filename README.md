# Editorial Portfolio

Next.js (App Router), TypeScript, Tailwind CSS v4, Framer Motion, Lenis, and Lucide, with an optional Supabase backend for the contact form and guestbook.

## Run locally

Requires Node.js 20.9 or newer (tested on 22).

```bash
npm install
npm run dev        # http://localhost:3000
```

With no environment variables, `npm run dev` uses **mock mode**: comments live in memory, contact messages are not saved, and everything resets on restart.

To test a production build in mock mode:

```bash
npm run build
ALLOW_MOCK=true npm start        # PowerShell: $env:ALLOW_MOCK="true"; npm start
```

## Make it yours

| What | Where |
| --- | --- |
| Name, bio, timeline, projects, social links | `data/portfolio.ts` |
| Images | Files in `public/`, paths in `media` and `categories` |
| CV | Replace `public/cv.pdf` |
| Colors | Tokens at the top of `app/globals.css` (the navbar tint and hero overlays also use `#12151c`) |
| Collage | `collage` in `data/portfolio.ts`; use `[]` to hide it |
| Live project or credential link | Add `externalUrl` to an item |

### Image slots

| Slot | Suggested asset |
| --- | --- |
| `[HERO_BG_IMAGE]` | Landscape, about 2400×1500, JPG or WebP |
| `[HERO_CUTOUT_PNG]` | Transparent PNG/WebP, about 1200×1350, subject touching the bottom edge |
| `[PORTRAIT_CUTOUT_PNG]` | Transparent PNG/WebP, 4:5 |
| `[BRAND_LOGO]` | Square SVG or 128×128 PNG |
| `[THUMBNAIL_IMAGE]` | 4:3, about 1200×900 |

### Image optimization

- `next/image` resizes and converts raster files to AVIF/WebP. The SVG placeholders are served as-is.
- Trim empty space around cutouts, or the headline overlap will look off. After swapping the hero cutout, adjust the headline's `top-[…svh]` or the cutout's `h-[60svh]` in `components/Hero.tsx` so the head overlaps the second line slightly.
- Keep source files under about 500 KB where you can.
- For remote images, add the host to `images.remotePatterns` in `next.config.ts`.

## Supabase setup

1. Create a project at supabase.com.
2. Run `supabase/schema.sql` in the SQL editor. It creates both tables and the `avatars` bucket.
3. Copy `.env.example` to `.env.local` and fill in:

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SECRET_KEY` | Secret key (`sb_secret_…`) from the API keys settings. The legacy `service_role` key also works. |

The key bypasses Row Level Security, so keep it server-side. Never add a `NEXT_PUBLIC_` prefix.

**Reading contact messages:** open `contact_messages` in the Table Editor. No email notification is sent.

**Moderating comments:** comments publish immediately. Set `is_hidden = true` on a row to remove it from the site. A hidden comment's avatar stays reachable by its URL until you delete the file from the bucket.

## Deploy to Vercel

1. Push the folder to a Git repository.
2. In Vercel, choose **Add New → Project** and import it. The Next.js preset needs no changes.
3. Add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` under Environment Variables.
4. Deploy. If you change variables later, redeploy.

Without Supabase, production forms return "not set up yet" so messages aren't silently lost. `ALLOW_MOCK=true` overrides this for a demo only; on serverless hosting, mock comments can disappear at any time.

## API

| Route | Input | Success |
| --- | --- | --- |
| `GET /api/guestbook` | none | `{ entries, total, mode }`, newest first, up to 100 entries |
| `POST /api/guestbook` | multipart: `name`, `message`, optional `avatar` | `201 { entry }` |
| `POST /api/contact` | JSON: `name`, `email`, `message` | `201 { ok: true }` |

Errors are `{ error, fields? }`. Types are in `types/index.ts`.

## Security notes

- Inputs are length-limited and stripped of control characters on the server. React escapes them on display; escape them yourself if you reuse them as raw HTML.
- Avatars are limited to 1 MB PNG, JPEG, or WebP, checked by file signature. The browser form crops them to 256 px, which removes EXIF data. Direct API uploads are stored as sent.
- Spam protection is a honeypot plus an in-memory limit of 5 posts per minute per IP. The limit is per server instance, so add a CAPTCHA or firewall rule if spam appears.

## Behavior notes

- The guestbook polls every 15 seconds while the tab is visible.
- With "reduce motion" enabled in the operating system, smooth scrolling and hero parallax are turned off.

## Structure

```
app/            layout, page, global styles, API routes
components/     Navbar, Hero, About, Timeline, FolderGrid, PortfolioSection, ContactGuestbook
data/           portfolio.ts
lib/            scrolling, validation, server storage
types/          shared interfaces
supabase/       schema.sql
```
