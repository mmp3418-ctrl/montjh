# Garden City LLC.

Public website for **garden-city.com.ly** — live Supabase only.

## Public pages (only 5)

| Path | Source |
|------|--------|
| `/` | `site_settings` (hero, logo, about) |
| `/facilities` | `public.facilities` |
| `/services` | `public.services` |
| `/gallery` | `public.gallery_items` (`image_url`, `category`, `title`, `created_at` DESC) |
| `/contact` | `management_contacts` + form → `contact_messages` |

Empty tables show clean empty states — no seed/fake cards.

Admin: `/login`, `/admin`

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
