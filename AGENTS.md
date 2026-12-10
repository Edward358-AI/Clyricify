# AGENTS.md — Clyricify

Guide for AI coding agents (Antigravity, Claude Code, etc.). Read this before changing anything.

## What this is

Nuxt 4 web app: search Chinese songs across several sources, then show lyrics stacked as Chinese → pinyin → English, with a Simplified/Traditional toggle. Users can register and save songs to playlists.

- Live: https://clyricify.vercel.app (Vercel). **It has real users** — treat production data with care.
- Repo: https://github.com/Edward358-AI/Clyricify (**public** — never commit secrets or databases).

## Stack

- Node 26 (pinned with `engines.node` in package.json; Vercel follows it)
- Nuxt 4 / Vue 3 / Tailwind CSS 4 (theme tokens in `app/assets/css/main.css` `@theme`; use them, don't hardcode colors)
- Nitro (H3) server routes in `server/api/`
- Drizzle ORM: **better-sqlite3 locally**, **Turso (libSQL) in production** — chosen in `server/database/index.ts` by whether `TURSO_DATABASE_URL` is set
- Gemini (`@google/generative-ai`) for lyric cleaning, `pinyin-pro`, `google-translate-api-x`, `opencc-js` (client-side S↔T)
- `@vercel/analytics` Nuxt module

## Commands

```
npm run dev          # local dev server (uses local SQLite)
npm run dev:host     # same, exposed on LAN
npm run typecheck    # nuxt typecheck
npm run build        # typecheck + build (what Vercel runs)
npm rebuild better-sqlite3   # after changing Node versions (native module)
```

There is no test suite. Verify changes with `npm run typecheck` and by running the app. `test-fallback.mjs` is a manual script for the Gemini fallback cascade.

## Layout

```
app/app.vue                    single page: search, song bar, lyrics, modals, state
app/components/                SearchBar, SearchResults, LyricsDisplay, CharacterToggle,
                               AuthModal, PlaylistsSidebar, PlaylistSelectorModal
app/utils/coverUrl.ts          formatCoverUrl() — https upgrade + NetEase size param
server/api/search.get.ts       parallel search: LRCLIB, NetEase, KuGou (@meting/core), local DB; round-robin merge
server/api/lyrics.get.ts       fetch → clean → enrich pipeline + DB cache (see below)
server/api/lyrics-version.get.ts  tiny endpoint the client polls for background refreshes
server/api/auth/*              register / login / logout / me
server/api/playlists/*         playlist CRUD + songs
server/database/schema.ts      users, sessions, playlists, songs, playlist_songs
server/utils/password.ts       scrypt hashing (legacy PBKDF2 verified + rehashed on login)
server/utils/session.ts        cookie sessions (`clyricify_session`, 30 days)
server/utils/translate.ts      translateText()
server/utils/updateQueue.ts    in-process background refresh queue
scripts/pull-from-turso.mjs    one-way prod → local data sync (backs up local db first)
scripts/purge-sessions.mjs     deletes all prod sessions (incident response)
database/songs/*.json          legacy hand-made "local_" songs
```

## Key flows

**Song IDs are source-prefixed**: `lrclib_`, `netease_`, `kugou_`, `local_`. `lyrics.get.ts` routes by prefix; unprefixed IDs fail with "Unknown source in ID".

**Lyrics pipeline** (`server/api/lyrics.get.ts`):
1. Cache hit in `songs` table (has `lyrics_json`, `last_updated`) → served directly. If `context=search` or older than 7 days, a background refresh is queued via `event.waitUntil()`.
2. Miss → fetch raw LRC from the source, strip timestamps.
3. Clean + extract credits: Tier 1 `gemini-2.5-flash` (`GEMINI_API_KEY`) → Tier 2 `gemini-2.5-flash-lite` (`GEMINI_API_FALLBACK`) → Tier 3 regex extractor `extractLyricsWithCode()`. The app must never break if Gemini is down.
4. Chinese lines get pinyin + English; result cached; client receives `LyricLine[]`.

**Background refresh**: client gets `refreshQueued` + `lastUpdated`, polls `/api/lyrics-version` every 15s (max ~8 tries), refetches when the timestamp changes.

**Playlists sidebar**: pushes the page layout above 700px, overlay at ≤700px; auto-closes on song pick below 1420px (`SIDEBAR_AUTO_CLOSE_BELOW_PX` in `app.vue`).

## Environment

- `.env` (git-ignored): `GEMINI_API_KEY`, `GEMINI_API_FALLBACK`. No Turso vars here, so dev uses local SQLite.
- `.env.turso` (git-ignored): `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, loaded only by the scripts in `scripts/`.
- Vercel holds the production env vars.

## Rules — read these

1. **Never commit** `.env*`, `database/*.db*`, or credentials. A database with user data was once committed to this public repo; it was purged. `.gitignore` covers these — don't weaken it.
2. **Never run `migrate_data.ts`.** It deletes every production table and replaces it with local data, wiping real users' accounts and playlists. To get production data locally, use `node scripts/pull-from-turso.mjs`.
3. **Don't point dev at production** (don't add Turso vars to `.env`). Local and production databases are intentionally separate, so playlists differ between them.
4. **No long-lived connections** (SSE, WebSockets, open streams). Vercel Fluid compute bills for the whole time a connection is open. Use short polling + `event.waitUntil()`. SSE was removed for this reason.
5. **Schema changes affect real data.** `server/database/schema.ts` changes need a migration plan for Turso; never drop or rewrite tables casually.
6. Passwords: use `hashPassword` / `verifyPassword` from `server/utils/password.ts`. Don't add new hashing.
7. Auth-protected routes call `requireAuthUser(event)` and must scope queries to that user's id (see `server/api/playlists/[id]/songs.get.ts`).
8. `package.json` has an `overrides` entry so `@vercel/analytics` accepts vue-router 5 — removing it breaks `npm install` on Vercel.
9. Pushing to `main` deploys to production. Run `npm run build` before pushing.

## Style

Match surrounding code: `<script setup lang="ts">`, Tailwind utility classes with theme tokens, inline SVG icons, small focused components. Comments only for non-obvious "why".
