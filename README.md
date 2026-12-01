# Garden City LLC.

Corporate website for **Garden City LLC.** — Tourism Investment Cooperation.

## Features

- Dark / Light theme with localStorage persistence
- Arabic (RTL) / English (LTR) bilingual UI
- Glassmorphism design, mobile-first navigation drawer
- Investments & categories grid
- Validated contact form, management cards, Google Maps embed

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

Copy `.env.example` to `.env.local`:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

## Storage

Admin uploads use the public Supabase Storage bucket **`images`**.  
Create the bucket (public) in the Supabase Dashboard, then apply the storage policies from `supabase_schema.sql` so authenticated users can upload and the public site can read.
