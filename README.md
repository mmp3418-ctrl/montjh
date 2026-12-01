# Garden City LLC.

Corporate website for **Garden City LLC.** — Tourism Investment Cooperation.

## Features

- Public website + Admin Dashboard sharing one Supabase project
- Dark / Light theme with localStorage persistence
- Arabic (RTL) / English (LTR) bilingual UI
- Live sync for site settings, facilities/amenities, and gallery
- Image uploads to the public Supabase Storage bucket `images`

## Scripts

```bash
npm install
npm run dev
npm run build
npm run preview
```

## Stack

React 19 · TypeScript (strict) · Vite · Tailwind CSS v4 · Lucide · Supabase

## Environment

Values are already set in `.env`, `.env.local`, and `.env.production`:

```bash
VITE_SUPABASE_URL=https://tmwyfskcznbwxdfsnvat.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_0xhNbRPzH1NbQfTSA89-uA_MrYnOHfq
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_0xhNbRPzH1NbQfTSA89-uA_MrYnOHfq
```

The client also accepts `NEXT_PUBLIC_*` aliases and ships with the same URL/key as code fallbacks, so missing-env banners stay off.

## Admin login

- Username: `admin`
- Password: `20262026`

Session persists across reloads and dashboard tabs. “View Live Website” opens the public site in a new tab and does not leave `/admin`.

## Database & Storage

Run `supabase_schema.sql` in the Supabase SQL Editor (tables, RLS, realtime, `images` bucket policies).  
Admin uploads use bucket **`images`** with sanitized paths like `gallery/1733…-abc123.jpg`.
