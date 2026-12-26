# AI Marketing OS: agent instructions

Shared rules for Claude Code, Codex and OpenCode. This file is the source of truth for how to work here.

## Project
Internal, multi-business AI marketing platform that generates qualified leads and online sales through research, content creation, Meta advertising and campaign optimization.
Path: POC → MVP → Production. Current stage: initialization (see `.ai/TASKS.md`).

## Stack
- Frontend: Next.js + TypeScript
- Backend: Supabase (Database, Auth, Storage, Edge Functions)
- AI agents: TypeScript
- AI providers: Claude and OpenAI, selected by environment variables
- Package manager: npm

## Folders
- `frontend/`: Next.js app
- `supabase/`: migrations, Edge Functions, Supabase config
- `agents/`: one folder per agent (see `agents/README.md`)
- `vendor/`: third-party code or reference material kept in the repo
- `docs/`: longer documentation for people
- `.ai/`: shared context for AI coding tools

## Coding rules
- Simple, modular, maintainable, beginner-friendly.
- Add a dependency or framework only when clearly needed.
- Do not introduce Docker, Kubernetes, LangChain, a separate Node.js server or other extra infrastructure.
- Secrets come from environment variables. Never commit them; add new variable names to `.env.example`.
- The Supabase secret key is server-only and never gets a `NEXT_PUBLIC_` prefix.
- Inspect and preserve existing files.

## Working agreement
1. At the start of a session, read `.ai/PROJECT.md`, `.ai/ARCHITECTURE.md`, `.ai/TASKS.md`, `.ai/DECISIONS.md` and `.ai/HANDOFF.md`.
2. Stay within the current task. Ask before starting the next one.
3. At the end, update `.ai/HANDOFF.md`, `.ai/TASKS.md` and `.ai/CHANGELOG.md`. Record new decisions in `.ai/DECISIONS.md`.
4. Commit only when the user approves.
