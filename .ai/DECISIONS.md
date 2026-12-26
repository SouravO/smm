# Decisions

## 2026-12-26
- Stages: POC → MVP → Production.
- Stack: Next.js + TypeScript, Supabase, TypeScript agents, npm.
- AI providers: Claude and OpenAI, configurable through environment variables.
- No Docker, Kubernetes, LangChain, separate Node.js server or unnecessary infrastructure.
- Each agent lives in its own folder.
- `AGENTS.md` and `.ai/` are the shared context for Claude Code, Codex and OpenCode.
