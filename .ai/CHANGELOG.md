# Changelog

## 2026-12-29: Supabase sign-in and database (switched off)
- Two tables with owner-only access, email sign-in, database storage behind `USE_SUPABASE`, and a one-time copy of local data. Not yet used with a real account.

## 2026-12-29: planner (live runs pending)
- Calendar screen: draft the next seven days of posts and ad ideas from the owner's notes. A used-up daily AI limit now has its own message.

## 2026-12-29: creative reviewer
- Content screen: check a poster, carousel or video and its caption before posting. Providers accept images and video; upload limit raised to 15 MB.

## 2026-12-29: competitor research
- Research screen: save a short brief and up to five competitors, compare public Instagram figures, and get AI findings linked to posts.

## 2026-12-28: live results and analyst agent
- Overview: Refresh data shows each business's real Instagram profile, posts and ad results. Analyse runs `agents/analyst` on Gemini and suggests the next three posts. Turbopack root is now the repository.

## 2026-12-27: Businesses page
- `/businesses`: add businesses, assign each a Page and ad account. Portfolio Pages are now listed. Sample businesses and figures removed. Settings points to the new page.

## 2026-12-27: Connect Facebook (local)
- Settings screen: connect and disconnect a Facebook login (read-only), listing Pages, linked Instagram and ad accounts. `npm run dev` now listens on localhost only. Not yet tried against Meta.

## 2026-12-27
- P14a (in progress): added a read-only Meta pull (`npm run pull:meta`) with offline tests and `docs/meta-access.md`; not run against Meta.
- P3a: added the Gemini provider (Interactions API, no new dependency) with offline tests; live text call and tool round trip passed. The live test caught a missing function name on tool results, now fixed.

## 2026-12-26
- Initialized project structure, configuration and documentation.
- Recorded product vision, architecture, decisions and the POC, MVP and Production roadmap.
- Added the session protocol and safety rules to `AGENTS.md`.
- P1: added TypeScript and test tooling, the provider interface and the mock provider.
- P2 (in progress): added the Claude provider, provider selector and live-check command; live check pending.
- M2 (early, at the user's request): scaffolded the Next.js app in `frontend/` with a placeholder page.
- F1, F2: added Tailwind, shadcn/ui and the Aceternity sidebar, built the dashboard shell with sample data, and recorded the screen plan.
- F3: redesigned the shell and built the Overview screen with sample data; replaced the root redirect page with a config redirect.
- Redesigned the dashboard: neutral palette, new typeface, one lead metric with a weekly chart, flat sections instead of cards.
- Added the Supabase MCP server to the project config and installed Supabase's agent skills (not yet authenticated).
- Added a temporary dummy login until the MVP; Supabase sign-in (M3) was built, then set aside as a patch.
