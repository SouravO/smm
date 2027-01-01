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

## Publishing ads through the API (started 2026-12-29)
Owner chose the Marketing API over the browser. Step 1: create one paused test ad by API. Done so far: `ads_management` was already "Ready for testing" on the LeadPilot app; added it to the login's requested permissions (tests pass). Result of the test (29 Dec about 09:20 IST): a PAUSED campaign and ad set named "API TEST (keep off) - Ad A copy" were created by API (IDs in `data/btb-hiring/api-test-ad.json`); the ad creative was refused with 1885183 because the LeadPilot app is in development mode, so there is no API ad yet. Publishing the app (Live mode) needs a public privacy policy URL; waiting for the owner. Rerun of the test script reuses the two IDs. Image upload by API not tested. Next steps after that: real login and token encryption, poster generation, Approve button with budget limit, results and pause. The token can now spend money and is stored unencrypted behind the dummy login: nothing goes live from the app until step 2.

## Ad test, second attempt (2026-12-30, about 15:00 IST)
Old Ad B switched off. New Ad B2 (keyword CIVIL, redrawn light poster `data/btb-hiring/ads/ad-b2.png`, rewritten caption) was published by hand in Ads Manager in the former API test campaign (now "BTB QC - Ad B2 (CIVIL)") and was rejected within minutes under the same "Online Gambling and Games" label; switched off, no review requested, no further variants without the owner's decision. The cause is not known. The owner then approved requesting a review of B2, but about 15:20 IST Business Support Home listed no ads at all (0 in every tab), so no review was submitted; try again later. Ad A was switched on again with its ad set extended to 1 Jan 2027 23:00 IST, ₹250 lifetime, ₹4.81 spent before the restart, Active. Ad account available funds then ₹94.32, less than Ad A's remaining budget; whether auto-reload adds money was not checked. Done by API: pause, activate, dates, rename, image upload. The "Got it" reconnect returned `meta=failed`; the earlier saved token already works with `ads_management`.

## First ad test (published 2026-12-29, results pending)
BTB Hiring, QC Civil Engineer in Calicut (owner confirmed open). Ad A: the 26 Dec post, keyword QC. Ad B: the app's plan (Calendar), keyword QC2, poster in `data/btb-hiring/ads/ad-b.png`, passed the app's checker 8 of 8. Run on `gemini-3.6-flash` through a one-off environment override because the usual model was at its daily limit; app settings unchanged. This is one Planner live run with a real role; the other P14f runs are still to do. Published 29 Dec about 02:14 IST with the owner's approval (₹500 ad spend, about ₹590 with tax): `BTB QC - Ad A (QC)` (rebuilt carousel of the 26 Dec slides and caption, not the shared post) and `BTB QC - Ad B (QC2)` (app's poster and caption). Each ₹250 lifetime, 29 to 31 Dec, Employment category, Instagram messages, Calicut + 40 km. 29 Dec about 02:20 IST: A In review; B Rejected, listed as "Online Gambling and Games" (looks like a mistake for a job ad). Review of B requested 29 Dec with the owner's approval; Meta says within 2 days, sometimes longer, which may be after the 31 Dec end date. Differences to remember when comparing: A is a carousel, B a single image. After it runs: press Refresh data, then Analyse, and count suitable applicants per ad. 29 Dec about 08:30 IST: A was Active (₹4.73 spent, 82 impressions, 66 reach, no conversations), then switched Off with the owner's approval so both can restart together. Ad set end dates are still 31 Dec; to restart: once B is decided, move both end dates (Meta's limits on this not checked) and switch A on. Those A figures predate the restart.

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

## Ad results on the dashboard (2027-01-01)

BTB Hiring data refreshed and re-analysed by script (Chrome was not connected); the page itself was not checked in a browser. Ad A: ₹4.81, 85 impressions, 70 reach, 2 clicks, no delivery seen after its restart, cause unknown; ends 1 Jan 23:00 IST. Possible next step: show each ad's status and rejection reason.

## Ad status on the dashboard (2027-01-01)

Done: status and rejection message per ad. Tests and type check pass and BTB Hiring data was refreshed; the page was not viewed in a browser. The saved analysis was not re-run.

## Project Manager post and ad (2027-01-01)

Draft only: 4 slides and caption in data/btb-hiring/ads/pm-*. App reviewer run on the first version; its two design fixes applied, not re-reviewed. Waiting for owner approval (role open, budget Rs 300 over 3 days, funds). Nothing posted or spent.

## Step 1: ready to go online (2027-01-01)

Verified: 19 frontend tests, type check, production build, forged dummy cookie refused by the production server, anonymous read of meta_connections refused. Not verified: a real Supabase sign-in, the database path for the Facebook login, and the data import.

Owner must: create their user in Supabase Auth and turn public sign-up off. Then set USE_SUPABASE=true, sign in, run the import, check, and only then remove the dummy login.

Open: the security advisor warns that public.rls_auto_enable() (not from our migrations) is callable by anyone. Before hosting: check upload size and run-time limits, and that the host builds frontend/ with ../agents. Another tool appears to be working in data/btb-hiring/ads/pm-kerala.

## Owner decision (2027-01-01): laptop only

The app is not going online; it runs on the owner's laptop via `Start Marketing OS.command`. Hosting steps and the Supabase sign-up actions above are on hold. Goal: the app itself posts and runs ads through Meta's API. Next: a public privacy policy page so the Meta app can be switched to Live (owner approval still needed).

Privacy policy text written: docs/privacy-policy.md (contact email chosen by the owner). Not published yet; Meta app still in development mode.

Verified 2027-01-01: privacy policy is public (https://sites.google.com/view/leadpilotprivacy/home), and Meta now accepts ad creative by API (test creative made, then deleted), so the app is no longer blocked by development mode. Next: build Run ad in the app.

## Run ad screen (2027-01-01)

Built (lib/ads.ts, lib/ad-store.ts, campaigns page). 23 tests and type check pass, the page loads. Meta accepted campaign and ad set in validate-only mode and a real carousel creative (then deleted). NOT verified: the ad step, switching on, the form submit and approval in the browser. No ad has been launched from the app.

Security: a Meta search reply printed the access token into a Claude session output on 2027-01-01. The owner was told to remove LeadPilot in Facebook Business Integrations and reconnect.

The other chat's paused "BTB Hiring | Project Manager" campaign (no ads) should stay off.

## Ad writer (2027-01-01)

Tried once with the real AI on the Project Manager slides; tests and type check pass; the upload page loads. The upload-to-review steps were not clicked through in a browser.

2027-01-01: the ad form failed on Gemini 503 (busy). It now says so and has "Ask the AI again".

## Corrected slides (2027-01-02)

One real AI run on a copy, slides checked by eye; 29 tests and type check pass. The buttons were not clicked in a browser. The slide logo is a redraw; the owner has not supplied the original file.

## Analytics screen (2027-01-02)

Built; tests and type check pass and the page loads with Meta's figures. Approvals, Leads, Business profile and Strategy are still placeholders. Nothing is committed.

## Leads screen (2027-01-02)

Built; tests and type check pass and the pages load. Forms not clicked in a browser. First ad from the app is live (campaign 120248053578530138, ends 4 Jan 00:08 IST).
