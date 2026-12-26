# AI Marketing OS: agent instructions

Shared rules for Claude Code, Codex and OpenCode. This file is the source of truth for how to work here.

## Project
Internal, multi-business AI marketing platform that generates qualified leads and online sales at lower acquisition cost. Full vision: `.ai/PROJECT.md`. Current status: `.ai/HANDOFF.md`.

## Stack
Next.js + TypeScript, Supabase (Postgres, Auth, Storage, Edge Functions), TypeScript agents, Claude / Gemini / OpenAI / mock providers, npm. Design: `.ai/ARCHITECTURE.md`.

## Folders
- `frontend/`: Next.js app
- `supabase/`: migrations, Edge Functions, Supabase config
- `agents/`: one folder per agent, plus `shared/` (see `agents/README.md`)
- `vendor/`: original third-party source with license and provenance
- `docs/`: longer documentation for people
- `.ai/`: shared context for AI coding tools

## Engineering rules
- Simple, readable, beginner-friendly, modular. Avoid unnecessary abstraction and dependencies.
- Keep frontend, backend and agents separate. Agents never import Supabase.
- No Docker, Kubernetes, LangChain or dedicated Node.js server in the initial stages.
- Inspect and preserve existing files.

## Safety rules
- Never fabricate business data or campaign results. Label synthetic data.
- Real ad spend and external publishing require human approval.
- Keep each business's data isolated.
- Secrets stay server-side and out of git and logs. Add new variable names to `.env.example`.
- The Supabase secret key never gets a `NEXT_PUBLIC_` prefix.
- Review third-party code, including its license, before using it.

## Session protocol
Start of a session:
1. Read this file, `.ai/HANDOFF.md` and `.ai/TASKS.md`, then the parts of `PROJECT.md`, `ARCHITECTURE.md` and `DECISIONS.md` the task needs.
2. Identify the next pending task and work only on it.

After a task:
1. Run the relevant tests.
2. Document completed work and known limitations.
3. Update `.ai/TASKS.md`, `.ai/HANDOFF.md` and `.ai/CHANGELOG.md` (and `.ai/DECISIONS.md` for new decisions).
4. Suggest a Conventional Commit message.
5. Wait for the user's approval before committing or starting the next task.

Never mark incomplete integrations or unverified functionality as completed.
