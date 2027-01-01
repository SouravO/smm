# Changelog

## 2027-01-02: Leads screen

- Add people who contacted a business, set their status, delete them. Analytics shows leads from ads and cost per lead.
- Lead details stay in `data/`, per business, and are not sent to the AI.

## 2027-01-02: Analytics screen

- Ad spend, reach, clicks and conversations for 90 days, totals and by day, read live from Meta. Cost per lead still needs the Leads screen.

## 2027-01-02: corrected slides

- "Make corrected slides" rewrites the four slides with ticked fixes and the owner's facts, drawn in the BTB Hiring design (`lib/slides.ts`, needs Google Chrome). Old slides stay until chosen.
- The ad writer now separates real fixes from questions, and leaves brand styling alone.
- Only BTB Hiring has a design.

## 2027-01-01: ad writer fills the Run ad form

- Upload slides, then `agents/adwriter` suggests caption, place, job-ad choice and poster fixes; code suggests a test budget. Every field is editable before review.
- A caption with [blanks] cannot be run.

## 2027-01-01: Run ad screen

- Campaigns page: upload slides and a caption, pick a city or state, budget and days, review, then Approve. Launched ads can be paused there.
- Budget is checked against Meta's minimum, the account's remaining money and a ₹5,000 guard. The campaign is switched on last.
- Known limits: Instagram message ads only, India only, ages 18-65, 40 km around a city.

## 2027-01-01: run on the laptop

- Added `Start Marketing OS.command` (double-click to start and open the app).

## 2027-01-01: ready to go online (step 1)

- Saved Facebook tokens are encrypted (AES-256-GCM, `TOKEN_KEY`); the local file was re-saved that way.
- New `meta_connections` table (owner-only RLS), applied to the Supabase project.
- A production build always uses Supabase sign-in, so the dummy login cannot go online.
- `APP_URL` sets the Facebook return address. The data import also copies the Facebook login.

## 2027-01-01: ad status on the dashboard

- The Overview now lists each ad with its status and Meta's rejection message, including rejected ads with no results.
- Known limit: Meta's API returned no policy name for the rejected ads; only Ads Manager showed it.

## 2027-01-01: ad results on the dashboard

- The Overview showed no ads because its data was pulled before the ads ran. Refreshed and re-analysed BTB Hiring.
- The empty ads message now says which date the data is from.
- Known limits: Meta's `last_30d` leaves out today; rejected ads have no results, so they are not listed.

## 2026-12-30: second ad attempt
- Ad A restarted until 1 Jan. A redrawn Ad B was rejected by Meta again and is switched off.

## 2026-12-29: ads permission
- "Connect Facebook" now also asks for `ads_management`. No ad has been created through the API yet: a paused test campaign and ad set were, but the ad needs the Meta app in Live mode.

## 2026-12-29: first ad test published
- Two BTB Hiring ads (owner's version and the app's version) published by hand in Ads Manager; results not yet in.
- Ad A paused after ₹4.73 spend while Meta re-reviews Ad B.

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
