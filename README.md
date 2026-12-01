# Garden City LLC.

Public website for **garden-city.com.ly** — exact Supabase schema sync.

## Public pages (only 5)

| Path | Table | Key columns |
|------|-------|-------------|
| `/` | `site_settings` | `site_name`, `logo_url`, `hero_*`, `hero_bg_url`, `about_title_*`, `about_text_*` |
| `/facilities` | `facilities` | active `name_*`, `description_*`, `icon`, `image_url`, `sort_order` |
| `/services` | `services` | active `title_*`, `description_*`, `icon`, `image_url`, `sort_order` |
| `/gallery` | `gallery_items` | `title`, `category`, `image_url`, `created_at` DESC |
| `/contact` | `management_contacts` + `contact_messages` | contacts: `label_*`, `type`, `value`; form: `name`, `email`, `phone`, `subject`, `message` |

Empty tables show clean empty states. Realtime on `site_settings`, `facilities`, `services`, `gallery_items`, `gallery`, `management_contacts`.

## Environment

```bash
VITE_SUPABASE_URL=https://tmwyfiskcznbwxdlfsvat.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_0xhNbRPzH1NbQfTSA89-uA_MrYnOHfq
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_0xhNbRPzH1NbQfTSA89-uA_MrYnOHfq
```
