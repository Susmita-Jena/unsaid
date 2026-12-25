# Unsaid

Anonymous year-end wall of notes. React + Vite + Tailwind + Supabase.

## Run locally
```
npm install
npm run dev
```
Keys live in `.env` (see `.env.example`). Vite needs the `VITE_` prefix (not `NEXT_PUBLIC_`).

## Deploy to Netlify
1. Push this project to a Git provider and import the repository in Netlify. Git-based deploys are recommended; Netlify reads `netlify.toml` for the build command (`npm run build`) and publish directory (`dist`).
2. In Netlify, open **Site configuration → Environment variables** and add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`

   Copy both values from your Supabase project settings. These `VITE_` values are included in the public website bundle. Use only the Supabase publishable (or legacy anon) key, never a secret or service-role key.
3. Trigger a deploy. If you add or change environment variables later, trigger a new deploy so Vite rebuilds the site with them.

For a manual deploy, run `npm run build` locally and upload `dist`. Vite bakes the environment values into the built files, so make sure the correct values are in your local `.env` before building; Netlify variables do not change an already-built upload.

Before launch, make sure the Supabase notes table, RPC functions, and row-level security policies are set up. Apply `supabase/hardening.sql` after the notes table and policies are created.

## Privacy
Stored per note: text, category, timestamp, hearts, reports. No user ids, no sessions, no IPs in the table.

## Database setup (Supabase SQL Editor, run in order)
1. The notes table + policies script (from chat)
2. `supabase/hardening.sql` (server-side profanity check + site-wide throttle)
