# Handoff

## State (2026-12-27)
The dashboard has a polished shell and a working Overview screen with labelled sample data; the other 10 screens are empty states. A dummy login is in place; no data backend or AI connection in the app. P2 code is done; its live check is pending, so P2 is not ticked.

## Done
S1, S2, P1, M2, F1, F2, F3. P2 code and offline tests, P3a.

## Supabase
`.mcp.json` points at project `uuydufmldvrzykugkabr` (write access; do not use with production data). The MCP server is authenticated; only read-only calls have been made. No tables or migrations.

The app does not use Supabase for now. At the user's request a dummy login (`frontend/lib/auth.ts`) covers it until the MVP, so M3 is not done. The Supabase sign-in code is saved in `docs/m3-supabase-signin.patch` (no lockfile; reinstall `@supabase/ssr@0.12.7` and `@supabase/supabase-js@2.121.0`). On 2026-12-26 public sign-up in the Supabase project was still on (`disable_signup: false`).

## Gemini
P3a is done: on 2026-12-27 `npm run check:provider` and a tool round trip passed against `gemini-helium`. `.env` holds the key. Free tier: synthetic data only.

## Next step
P4: draft a labelled synthetic business and a research-quality rubric; the user approves both. Other open items: F4, or finishing P2 (needs a Claude credential).

## Known limitations
- The Gemini provider has no retries: rate limits (429) and high-demand errors (503, seen once in testing) fail the run.
- The dummy login is not security: its password is in the repo and its cookie can be forged. Replace it (M3) before any real data or public deployment.
- An unknown business ID shows the not-found page but returns HTTP 200, because the page streams.
- The phone menu does not trap focus or return it to the menu button.
- After switching business, keyboard focus goes back to the top of the page.
- Frontend tests cover only the metric calculations and sample totals (`cd frontend && npm test`); screens were checked by build and in the browser.
- The Claude provider has never called the real API. It has no streaming, image input, cost calculation or refusal fallback.
- The reference repo has had a preliminary check only; the full review is P8.
- Meta API requirements and Meta Muse access are unverified (M1, R7).

Open questions are in `DECISIONS.md`.
