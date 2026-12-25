# Unsaid ✦

### Say what you never said.

Some things are easier to let go of when you can put them into words. **Unsaid** is a quiet, anonymous place to leave a wish, a secret, a regret, or something you never got to say — and find comfort in the words other people leave behind.

Write a note, choose the paper that feels right, and release it onto the wall. No names or accounts; just words, shared gently.

## A little of what you can do

- Leave a note as a **wish**, **secret**, **regret**, or **something unsaid**.
- Read the shared wall and browse notes by category.
- Leave a little heart on a note that resonates, or report one that shouldn't be there.
- Write up to 280 characters; notes are checked and submissions are gently rate-limited.

## A note on privacy

Unsaid doesn't ask you to make an account or attach your name to a note. The notes table stores the note text, category, timestamp, heart count, and report count — not a user ID or IP address. Your browser uses local storage to remember your reactions and a short writing cooldown.

Notes posted to the wall are visible to other visitors, so please don't include personal details you wouldn't want to share.

## Made with

React · Vite · Tailwind CSS · Supabase

## Run it locally

```sh
npm install
npm run dev
```

Create a `.env` file using `.env.example` and fill in your Supabase project URL and publishable key. Vite requires the `VITE_` prefix.

## Supabase setup

Before the wall can save and load notes, open the Supabase SQL Editor and run these scripts in order:

1. [`supabase/setup.sql`](./supabase/setup.sql) creates the notes table, row-level security policies, and the `heart_note` and `report_note` RPC functions.
2. [`supabase/hardening.sql`](./supabase/hardening.sql) adds server-side checks and a site-wide submission throttle.

## Deploy to Netlify

1. Push the project to a Git provider and import the repository in Netlify. The included [`netlify.toml`](./netlify.toml) sets the build command to `npm run build` and the publish directory to `dist`.
2. In **Site configuration → Environment variables**, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from your Supabase project.
3. Deploy. If you change these variables later, trigger a new deploy so the site is rebuilt.

`VITE_` values are included in the public website bundle. Use only a Supabase publishable (or legacy anon) key — never a secret or service-role key.

For a manual deploy, run `npm run build` locally and upload `dist`. Make sure the correct values are in your local `.env` before building; Netlify variables don't change an already-built upload.
