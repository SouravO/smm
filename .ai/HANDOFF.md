# Handoff

## State (2026-12-26)
TypeScript and test tooling, the provider interface and the mock provider work. No real AI provider, agent, application or integration yet.

## Done
S1, S2, P1. Check with `npm test` and `npm run typecheck`.

## Next step
P2 in `TASKS.md`, once the user approves it: Claude provider, selected by env. Include `mock` in the `AI_PROVIDER` comment in `.env.example`, and document which env file a local command reads.

## Known limitations
- The interface has no streaming, image input, retries or cost calculation.
- Its tool-call messages have only been exercised against the mock, so P2 and P3 may need to adjust it.
- The reference repo has had a preliminary check only (see `PROJECT.md`); the full review is P8.
- Meta API requirements and Meta Muse access are unverified (M1, R7).

Open questions are in `DECISIONS.md`.
