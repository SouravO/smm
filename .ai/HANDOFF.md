# Handoff

## State (2026-12-26)
P2 code is done; its live check is pending, so P2 is not ticked. The Next.js app in `frontend/` is scaffolded (M2, done early): a placeholder page, no features. No agent or integration yet.

## Done
S1, S2, P1, M2. P2 code and offline tests (`npm test`, `npm run typecheck`).

## Next step
Finish P2: set up a Claude credential (`ant auth login`, or `ANTHROPIC_API_KEY` in the root `.env`), set `AI_PROVIDER=anthropic` and `ANTHROPIC_MODEL` in `.env`, then run `npm run check:provider` with the user's approval. Tick P2 if it returns text and token usage and no key appears in git or logs.

## Known limitations
- The Claude provider has never called the real API.
- No streaming (output is limited to 21,333 tokens), image input or cost calculation.
- No refusal fallback: a refusal is reported as `stopReason: "refusal"`.
- Cached-token counts are not reported (prompt caching is not used).
- The reference repo has had a preliminary check only (see `PROJECT.md`); the full review is P8.
- Meta API requirements and Meta Muse access are unverified (M1, R7).

Open questions are in `DECISIONS.md`.
