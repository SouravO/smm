# AI Marketing OS

Internal, multi-business AI marketing platform that aims to generate qualified leads and online sales through research, content creation, Meta advertising and campaign optimization.

**Status:** early POC. There is a dashboard that lists your businesses and their connected Meta accounts, with no results or agent yet; see [.ai/HANDOFF.md](.ai/HANDOFF.md).

## Development
Needs Node.js 22.18 or later.

```sh
npm install
npm test
npm run typecheck
npm run check:provider   # one live AI call using .env; costs money
```

The web app is separate: see [frontend/README.md](frontend/README.md).

## Layout
| Folder | Purpose |
|---|---|
| `frontend/` | Next.js + TypeScript app |
| `supabase/` | Database, Auth, Storage, Edge Functions |
| `agents/` | TypeScript AI agents, one folder each |
| `vendor/` | Third-party code or reference material |
| `docs/` | Documentation |
| `.ai/` | Shared context for AI coding tools |

## Where to read next
- Rules for contributors and AI tools: [AGENTS.md](AGENTS.md)
- Goal and scope: [.ai/PROJECT.md](.ai/PROJECT.md)
- Architecture: [.ai/ARCHITECTURE.md](.ai/ARCHITECTURE.md)
- Tasks: [.ai/TASKS.md](.ai/TASKS.md)

## Configuration
Variable names are listed in [.env.example](.env.example). Real values go in untracked env files.
