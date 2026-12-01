# Garden City LLC.

Corporate website + Admin Dashboard for **Garden City LLC.**

## Environment

```bash
VITE_SUPABASE_URL=https://tmwyfiskcznbwxdlfsvat.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_0xhNbRPzH1NbQfTSA89-uA_MrYnOHfq
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_0xhNbRPzH1NbQfTSA89-uA_MrYnOHfq
```

Same values live in `.env`, `.env.local`, `.env.production`, and client fallbacks.

## Admin login

- Username: `admin`
- Password: `20262026`

Admin stays on `/admin` / `/login` only (no public-site links from the dashboard).

## Scripts

```bash
npm install
npm run dev
npm run build
```

## Database & Storage

Run `supabase_schema.sql` in the Supabase SQL Editor.  
Gallery uploads use Storage buckets `images` (preferred) or `gallery`, then insert into `public.gallery` (with `gallery_items` fallback).
