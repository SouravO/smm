# Handoff

## State (2026-12-27)
The dashboard has a polished shell, a `/businesses` page and empty dashboard screens. A dummy login is in place; no data backend or AI connection in the app. P2 code is done; its live check is pending, so P2 is not ticked.

## Done
S1, S2, P1, M2, F1, F2, F3. P2 code and offline tests, P3a.

## Supabase
`.mcp.json` points at project `uuydufmldvrzykugkabr` (write access; do not use with production data). The MCP server is authenticated; only read-only calls have been made. No tables or migrations.

The app does not use Supabase for now. At the user's request a dummy login (`frontend/lib/auth.ts`) covers it until the MVP, so M3 is not done. The Supabase sign-in code is saved in `docs/m3-supabase-signin.patch` (no lockfile; reinstall `@supabase/ssr@0.12.7` and `@supabase/supabase-js@2.121.0`). On 2026-12-26 public sign-up in the Supabase project was still on (`disable_signup: false`).

## Gemini
P3a is done: on 2026-12-27 `npm run check:provider` and a tool round trip passed against `gemini-helium`. `.env` holds the key. Free tier: synthetic data only.

## Next step
P14a: the user creates the Meta app and a test token (`docs/meta-access.md`), then run the pull and compare with Ads Manager. Do not send pulled data to free-tier Gemini.

P15: businesses are now saved; offer, location, goal and written authorization are still needed. P4 is postponed.

## Businesses and Connect Facebook (P14b)
Done in the running app on 2026-12-27: `/businesses` connects a Facebook login, adds businesses and assigns each a Page (with Instagram). Two real businesses are saved in `data/` (gitignored). The sample businesses and figures are removed, so every dashboard screen is empty. Not yet checked: survival across a server restart, Disconnect. No ad account is assigned. `npm run pull:meta` still uses the root `.env` token. M13 is not done.

## Known limitations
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
