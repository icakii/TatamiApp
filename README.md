# TatamiApp

The member app for every club on the Tatami platform, built as one installable PWA. Each club lives under its own path (`/<club-slug>/...`): students and parents see their schedule, competitions, payments, profile and the club store, and club owners and coaches manage members, attendance, payments, messages and the schedule under `/<club-slug>/admin`.

A club's name, logo, colours and optional features come from the database, so adding a club needs no code change.

## Stack

- React 18 + TypeScript (strict), built with Vite
- React Router
- Supabase (Postgres + Auth + Row Level Security)
- TanStack Query
- Tailwind CSS
- react-i18next (Bulgarian default, English toggle)
- vite-plugin-pwa, with push notifications

## Getting started

```bash
npm install
cp .env.example .env   # fill in the values, see below
npm run dev
```

## Environment variables

| Variable | Where to get it |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project settings -> API -> Project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase project settings -> API -> anon public key |
| `VITE_PADDLE_CLIENT_TOKEN` | Paddle -> Developer tools -> Authentication -> client-side token |
| `VITE_PADDLE_ENV` | `sandbox` or `production` |
| `VITE_CLUB_SLUG` | Local dev only. Must match a `clubs.slug` row. |
| `VITE_TATAMI_URL` | The Tatami site, linked from the footer credit |

Never put a Supabase service-role key or any other secret in a `VITE_*` variable — anything with that prefix is bundled into the client and is publicly readable.

## Scripts

- `npm run dev` - start the local dev server
- `npm run build` - type-check and build for production
- `npm run lint` - run the linter
- `npm run preview` - preview the production build locally

## Related repos

The database schema, security policies and Edge Functions live in [TatamiHub](https://github.com/icakii/TatamiHub) under `supabase/`. The marketing site is [Tatami](https://github.com/icakii/Tatami), and [KimeClub](https://github.com/icakii/KimeClub) is the demo club's public website.
