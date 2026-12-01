# Garden City LLC.

Public website for **garden-city.com.ly** — connected exclusively to the current Supabase project.

## Connection

```bash
VITE_SUPABASE_URL=https://uohojwxeiadqdauycfio.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_i1zOIw6P9V1EhhItCuyfGg_2KlJSoi1
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_i1zOIw6P9V1EhhItCuyfGg_2KlJSoi1
```

Reads use `Cache-Control: no-store`. Realtime listens on `site_settings`, `facilities`, `services`, `gallery_items`, `gallery`, and `management_contacts`.

## Public pages (only 5)

| Path | Source |
|------|--------|
| `/` الرئيسية | `site_settings` |
| `/facilities` المرافق الترفيهية | active `facilities` by `sort_order` |
| `/services` الخدمات | active `services` by `sort_order` |
| `/gallery` معرض الصور | `gallery_items` by `created_at` DESC |
| `/contact` التواصل | active `management_contacts` + form → `contact_messages` |

Empty tables show clean empty states — no hardcoded/fake content.

Admin: `/login`, `/admin`

## Brand

Forest Green `#233d27` · Sky `#7abce0` · Navy `#12103d` · naming `LLC.`
