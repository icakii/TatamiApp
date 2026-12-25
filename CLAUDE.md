# TatamiApp

The member app for every club on Tatami, as one installable PWA. The club is the first part of the URL (`/<slug>/...`). Students and parents see home, schedule, competitions, payments, profile and store. Club owners and coaches get the admin area under `/<slug>/admin`.

Note: `README.md` here is a leftover copy of the KimeClub README and does not describe this repo.

## Commands

- `npm install` then `npm run dev` to run locally (needs `.env`, see `.env.example`)
- `npm run build` type-checks (`tsc -b`) and builds. Run it before every push: a type error breaks the deploy.
- `npm run lint` runs oxlint. There are no automated tests.

## Stack

React 18, TypeScript (strict), Vite, React Router 7, TanStack Query, Tailwind 4, Supabase (Postgres, Auth, Row Level Security).

## Working rules

- Small fixes go straight to `main`. Hristo has approved this for the Tatami projects.
- Keep commits small, with a plain one-line message describing what changed for the user.
- Never put a service-role key or any other secret in a `VITE_*` variable or in the repo. Only the Supabase anon key and the Paddle client token belong in the client.
- All four Tatami repos share one Supabase project. The schema, RLS policies, migrations and Edge Functions live in the `TatamiHub` repo under `supabase/`. A change that needs a new column or policy is a new numbered migration there, not an edit here.
- Data access goes through hooks in `src/hooks/` (one per table or feature, built on TanStack Query). Add to the matching hook before querying Supabase from a component.
- User-facing text lives in `src/i18n/locales/bg.json` and `en.json`. Bulgarian is the default. Add every new string to both files.

## Where things are

- `src/App.tsx`: all routes. Shared pages (login, register, legal) sit at the top level, everything else under `/:slug`.
- `src/hooks/useClub.tsx`: loads the club from the slug. Use `useClubPath()` to build links inside a club, never a hardcoded `/kime/...`.
- `src/pages/app/` and `src/components/app/`: member screens. `src/pages/admin/` and `src/components/admin/`: club staff screens.
- Club name, logo, accent colour, look (`washi` or `clean`) and optional features (grades, QR check-in, store) come from the `clubs` row. Do not hardcode anything club-specific.
- `vite.config.ts` holds the PWA manifest and offline caching. `public/push-sw.js` handles push notifications.

## Sibling repos

- `icakii/Tatami`: marketing and ordering site (tatamistudio.net)
- `icakii/TatamiApp`: the one member app for every club, at `/<club-slug>/...`
- `icakii/KimeClub`: public club website for the demo club, Kime Karate Club
- `icakii/TatamiHub`: internal admin hub, plus the shared database and Edge Functions

