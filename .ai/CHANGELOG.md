# Changelog

## 2026-12-27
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
