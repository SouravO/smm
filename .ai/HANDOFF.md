# Handoff

## State (2026-12-26)
The dashboard has a polished shell and a working Overview screen with labelled sample data; the other 10 screens are empty states. No backend, sign-in or AI connection in the app. P2 code is done; its live check is pending, so P2 is not ticked.

## Done
S1, S2, P1, M2, F1, F2, F3. P2 code and offline tests.

## Supabase
`.mcp.json` points at project `uuydufmldvrzykugkabr` (write access; do not use with production data). The user still has to approve the server and authenticate; no tool has been called yet. Nothing in the database or `supabase/` has changed. Skills are in `.agents/skills/`.

## Next step
The user picks one:
- F4, the Business profile screen (`docs/frontend-screens.md`).
- Finish P2: set up a Claude credential (`ant auth login`, or `ANTHROPIC_API_KEY` in the root `.env`), set `AI_PROVIDER=anthropic` and `ANTHROPIC_MODEL`, then run `npm run check:provider` with approval.

## Known limitations
- An unknown business ID shows the not-found page but returns HTTP 200, because the page streams.
- The phone menu does not trap focus or return it to the menu button.
- After switching business, keyboard focus goes back to the top of the page.
- Frontend tests cover only the metric calculations and sample totals (`cd frontend && npm test`); screens were checked by build and in the browser.
- The Claude provider has never called the real API. It has no streaming, image input, cost calculation or refusal fallback.
- The reference repo has had a preliminary check only; the full review is P8.
- Meta API requirements and Meta Muse access are unverified (M1, R7).

Open questions are in `DECISIONS.md`.
