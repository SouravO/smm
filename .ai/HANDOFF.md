# Handoff

## State (2026-12-29)
The dashboard has a `/businesses` page and a live Overview (P14c below); the other screens are placeholders. A dummy login is in place; no database. The AI analysis runs on free-tier Gemini. P2 code is done; its live check is pending, so P2 is not ticked.

## Done
S1, S2, P1, M2, F1, F2, F3. P2 code and offline tests, P3a.

## Supabase
`.mcp.json` points at project `uuydufmldvrzykugkabr` (write access; do not use with production data). The MCP server is authenticated; only read-only calls have been made. No tables or migrations.

The app does not use Supabase for now. At the user's request a dummy login (`frontend/lib/auth.ts`) covers it until the MVP, so M3 is not done. The Supabase sign-in code is saved in `docs/m3-supabase-signin.patch` (no lockfile; reinstall `@supabase/ssr@0.12.7` and `@supabase/supabase-js@2.121.0`). On 2026-12-26 public sign-up in the Supabase project was still on (`disable_signup: false`).

## Gemini
P3a is done: on 2026-12-27 `npm run check:provider` and a tool round trip passed against `gemini-helium`. `.env` holds the key. Free tier: synthetic data only.

## Next step
The owner is finishing the AI marketing team plan one step at a time: finish the planner's live runs (P14f). Foundations (real login, database, hosting) needs the owner's yes. Get approval before committing. Turn Gemini billing on when the owner can. P14a still needs ad figures matched against Ads Manager.

P15: businesses are now saved; offer, location, goal and written authorization are still needed. P4 is postponed.

## Businesses and Connect Facebook (P14b)
Done in the running app on 2026-12-27: `/businesses` connects a Facebook login, adds businesses and assigns each a Page (with Instagram). Three real businesses (each with its own Page) are saved in `data/` (gitignored). The sample businesses and figures are removed. Connection and businesses survived a server restart (checked 2026-12-28). Not yet checked: Disconnect. BTB Hiring has its own Instagram, business portfolio and ad account (created 2026-12-28, no payment method yet); it is the only business with an ad account assigned. `npm run pull:meta` still uses the root `.env` token. M13 is not done.

## Live results and analyst (P14c)
On 2026-12-28 each business's Overview showed real Instagram data after **Refresh data** (all three, in the browser). **Analyse** ran for all three on free-tier Gemini (key and model from the root `.env`; `GEMINI_ALLOW_FREE_TIER=true` in `frontend/.env.local`, remove once billing is on). BTB Hiring figures were spot-checked against the data. A run takes a few minutes and can fail on high demand (503). Data and reports are in `data/<business id>/`. Next after P14c: create ads from the app, which needs `ads_management`, real sign-in (M3), encrypted tokens (M13) and approval (M12).

## Competitor research (P14d)
On 2026-12-29 the Research screen ran for BTB Hiring: it read `kozhikodejobs` and `hirevointernational` through Meta business discovery and wrote findings with post links (`agents/researcher`). Likes, dates and comment totals were spot-checked against the data. Both competitors were found by Claude through web search; the owner confirmed those two on 2026-12-29. The other brief details are still unconfirmed guesses, so the box is not ticked. The other two businesses have no competitors yet and have not been run. The owner said to finish the plan one step at a time; next is the creative reviewer, after they check this step.

## Creative reviewer (P14e)
On 2026-12-29 the Content screen checked synthetic test files on free-tier Gemini: a faulty poster (all planted faults caught, planted instruction ignored), a 12.7 MB image and a 3-second video. After tightening the rules, a clean poster passed 8 of 8 and a two-slide carousel was read in file name order with its pay conflict caught. No real creative has been checked yet. Untested: HEIC, a real iPhone MOV, sound in video, the paid-ad option. Files are not stored; `agents/reviewer`. Uploads are capped at 14 MB (inline to Gemini); longer videos need the Gemini Files API.

## Planner (P14f, not finished)
Built on 2026-12-29 (`agents/planner`, Calendar screen). Offline tests and build pass; the screen was checked with synthetic data, since deleted. No live run: free-tier `gemini-helium` allows 20 requests a day and they were used up (503, then 429). After it resets, do the three runs in TASKS. The creative reviewer has still not been tried on a real creative.

## Supabase step 1 (in progress, M3 and M4 not ticked)
Built on 2026-12-29: `businesses` and `business_documents` tables (migration in `supabase/migrations/`, applied to project `uuydufmldvrzykugkabr`), owner-only Row Level Security checked with two synthetic users in a rolled-back transaction, email sign-in, and storage through `frontend/lib/store.ts`. It is switched off until `USE_SUPABASE=true` is in `frontend/.env.local`. No data has been uploaded. The Facebook login stays in `data/`. Not run: a real sign-in, the database reads and writes from the app, and the copy.

Order from here: (1) owner turns off public sign-up (it was still on) and adds their user with Auto Confirm; (2) check sign-up is off and one user exists; (3) set `USE_SUPABASE=true`, owner signs in; (4) owner presses "Copy the data from this computer" on `/businesses`; (5) check the three businesses, then remove the copy action (`lib/import.ts`), the dummy login and, after asking, the old result files. Then encrypt the Facebook login.

## Known limitations
- Free-tier AI: 20 requests a day for the model, shared by Analyse, Research, Check it and Plan the week.
- The researcher sees captions, likes, comments and follower counts of the latest 25 posts. No web search, competitor ads, reach or images.
- The analyst sees captions and figures, not images or video. It reads the latest 25 posts only.
- Meta returned no reach or click values for Facebook posts; cause unknown (`read_insights` is not requested).
- Connect Facebook tokens sit unencrypted in `data/meta-connections.json`, behind the dummy login, for every business alike. Local development only.
- The Gemini provider has no retries: rate limits (429) and high-demand errors (503, seen once in testing) fail the run.
- Businesses cannot be renamed or removed in the app; edit `data/businesses.json`.
- The dummy login is not security: its password is in the repo and its cookie can be forged. Replace it (M3) before any real data or public deployment.
- An unknown business ID shows the not-found page but returns HTTP 200, because the page streams.
- The phone menu does not trap focus or return it to the menu button.
- After switching business, keyboard focus goes back to the top of the page.
- Frontend tests cover only metrics, businesses and the Meta connection (`cd frontend && npm test`); screens were checked by build and in the browser.
- The Claude provider has never called the real API. It has no streaming, image input, cost calculation or refusal fallback.
- The reference repo has had a preliminary check only; the full review is P8.
- Meta API requirements and Meta Muse access are unverified (M1, R7).

Open questions are in `DECISIONS.md`.
