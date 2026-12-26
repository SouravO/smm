# Architecture

Everything here is planned. Nothing is built.

## Components
- `frontend/`: Next.js + TypeScript UI
- `supabase/`: Database, Auth, Storage, Edge Functions
- `agents/`: TypeScript agents, each self-contained
- AI providers: Claude and OpenAI, chosen by `AI_PROVIDER`

There is no separate Node.js server.

## Proposed principles (not yet designed or approved)
- Business data is isolated per business, enforced with Row Level Security.
- Provider-specific code stays behind one small shared interface.

## Open questions
- Where do agents run: Supabase Edge Functions (Deno, with execution limits) or Next.js server code?
