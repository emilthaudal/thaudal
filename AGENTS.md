<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

Personal site for thaudal.com, hosted on Vercel (deploys from `main`).

## Toolchain

- **Bun** is the package manager. Never use npm, yarn or pnpm.
- **Next.js 16**, **React 19**, **TypeScript 5** (strict).
- **Tailwind CSS v4**: CSS-first config in `src/app/globals.css`, no `tailwind.config.*`.
- **Bun 1.5** for lint, format and type check (`bun lint`, `bun fmt`, `bun check`). Lint config is `.oxlintrc.json` (react, nextjs, typescript, jsx-a11y plugins); formatting is Bun's Prettier-compatible default. Vercel runs Bun `1.x` (`vercel.json`), as it doesn't offer a `1.5.x` pin yet.
- **shadcn/ui**: style `radix-sera`, base color `taupe`, components in `src/components/ui`.
- **Path alias:** `@/*` → `./src/*`.

## Commands

```bash
bun install
bun run dev                   # http://localhost:3000
bun run build                 # also type-checks
bun lint                      # lint
bun lint src/app/page.tsx     # lint one file
bun fmt                       # format (bun fmt --check to verify)
bun check                     # type-check only
bun test                      # tests for the activity chart's data
bun run work-activity         # save the work account's daily counts
```

There is no codegen.

## Layout

- `src/app/page.tsx`: home page.
- `src/app/now/page.tsx`: `/now` page. Its "Lately" and "Notes" sections build themselves (contributions over 30 days across both accounts, public personal repos pushed in that time, the newest garden notes) and refresh hourly; the rest is hand-written.
- `src/app/vods/page.tsx` and `src/components/vod-tracker.tsx`: spoiler-free Worlds 2026 VOD list. Data is `src/data/worlds-2026.json`, updated daily by a Claude Code scheduled task that pushes to `main`; watched state is per browser (localStorage). `src/app/vods/schedule/route.ts` serves the same JSON so an open tab picks up a newer deploy when it regains focus.
- `src/app/forever/` and `src/data/wow-forever.ts`: WoW Forever screenshot journal at `/forever`. Its own always-dark look in `journal.module.css`, separate from the site's visual system. Images live in `public/forever/`, resized to 1920px wide and named `MMDDYY_HHMMSS.jpg` after the in-game screenshot timestamp; add a screenshot by dropping the file there and adding an entry to the data file.
- `src/app/garden/`, `src/lib/garden.ts` and `src/components/garden-search.tsx`: the digital garden at `/garden`, with backlinks and search. It publishes only notes under `Tech/Prism` in the Obsidian vault whose frontmatter has `public: true`. `bun run garden` copies them into `content/garden/` (read-only on the vault; drops other frontmatter, `%% comments %%` and HTML comments; removes notes no longer public), and that folder is what the site builds from. Links (wikilinks or `.md` links) to notes that aren't public render as plain text, and so does any link that isn't http(s), mailto, an anchor or a garden note. Never set `public: true` on a note yourself: that is Emil's call.
- `src/app/api/github-activity/route.ts` and `src/lib/github-activity.ts`: GitHub contribution heatmap, merged across both accounts and cached for an hour. `src/data/work-activity.json` keeps the work account's daily counts since 2024, so the chart still has them if access to that account ends. `bun run work-activity` updates it; run it before leaving the job.

## Environment variables

The heatmap needs these in `.env.local`:

```
GITHUB_TOKEN_PERSONAL=   # PAT for emilthaudal (scope: read:user)
GITHUB_TOKEN_WORK=       # PAT for emilthaudalwg (scope: read:user)
```

Without them the heatmap shows "Activity unavailable".

## Git

Pushing directly to `main` is fine; no branch or PR needed.

## Gotchas

- `suppressHydrationWarning` on `<html>` is intentional; next-themes needs it.
