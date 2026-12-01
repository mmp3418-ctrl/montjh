# Garden City LLC.

Public website for **garden-city.com.ly** + Admin Dashboard.

## Public pages (only 5)

1. `/` — Home (hero, about/intro, highlights from `site_settings`)
2. `/facilities` — Recreational facilities from `public.facilities`
3. `/services` — Services from `public.services`
4. `/gallery` — Photos from `public.gallery` with lightbox
5. `/contact` — Channels from `management_contacts` + form → `contact_messages`

Admin remains at `/login` and `/admin`.

## Environment

```bash
VITE_SUPABASE_URL=https://tmwyfiskcznbwxdlfsvat.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_0xhNbRPzH1NbQfTSA89-uA_MrYnOHfq
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_0xhNbRPzH1NbQfTSA89-uA_MrYnOHfq
```

## Scripts

```bash
npm install
npm run dev
npm run build
```

Run `supabase_schema.sql` in the Supabase SQL Editor to create/update tables and RLS.
