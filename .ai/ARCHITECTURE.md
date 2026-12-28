# Architecture

Built so far: the provider interface (`agents/shared/provider.ts`), the mock and Claude providers (the Claude one not yet verified live) and the provider selector. `frontend/` is a Next.js app shell and Overview screen with sample data and no backend. Everything else is planned.

## Principles
- Supabase-first. No dedicated server, containers or agent framework until a requirement calls for one.
- The agent engine is plain TypeScript and never imports Supabase or Next.js.
- Business workflows never name a model or provider.
- Every piece of business data belongs to exactly one business.
- Approval for publishing and spending is enforced in code, never by a prompt.

## Modules
| Module | Responsibility | Must not |
|--------|----------------|----------|
| `frontend/` | Next.js UI: businesses, content, approvals, analytics | Hold secrets or call AI providers from the browser |
| `supabase/` | Postgres, Auth, Storage, Edge Functions, RLS, scheduled jobs, adapters that connect agents to data | Contain marketing logic |
| `agents/<name>/` | One agent: instructions, tools, skills, execution logic, tests | Import Supabase |
| `agents/shared/` | Provider interface and providers, shared types, data interfaces | Depend on any one agent |
| `vendor/` | Original third-party source, unmodified | Be imported at runtime |

## Frontend
- Routes: `/b/[businessId]/<screen>`. The screen list is `frontend/lib/screens.ts`; the shell is `frontend/components/app-shell.tsx`. Route files stay small; screen UI is in `frontend/components/screens/`.
- Tailwind CSS v4, shadcn/ui and Aceternity UI. Copied components live in `frontend/components/ui/`.
- Business IDs are checked against sample data only. This is not access control (M4).

## Agent engine
An agent is a function: **input + business context + provider + tools → structured result**. It receives everything it needs as arguments.

- **Provider interface:** one small interface (messages and tool definitions in; text, tool calls, stop reason and token usage out) with `mock`, `anthropic`, `gemini` and (P3) `openai` implementations. Opaque `providerContent` is copied back unchanged across turns. `AI_PROVIDER` and the model variables are read server-side only.
- **Data interfaces:** agents read business context and memory through interfaces. POC: local files. MVP: Supabase adapters.
- **Runtime:** POC agents run from a local command (no server). This keeps them movable to Edge Functions, Next.js server code or a later Node.js backend. Use only APIs that work in both Node and Deno, or isolate the difference in an adapter.
- **Frontend package:** `frontend/` has its own `package.json`. It imports `agents/` from server code, so `turbopack.root` is the repository.

## Data flow (MVP)
```
User → Next.js → Edge Function / server code (auth + business check)
                   → load that business's context and memory
                   → agent → provider (Claude / Gemini / OpenAI) and tools
                   → save draft
User reviews → approve → publish/spend step checks the stored approval → Meta APIs
Results and conversions → Postgres → analytics → memory → next run
```

## Security
- RLS on every business table, keyed by business membership, with tests that one business cannot read another's rows.
- Server code using the secret key bypasses RLS, so it must check business membership itself.
- AI keys and Meta tokens stay server-side. Meta tokens are stored encrypted.
- Web pages, comments and competitor content are untrusted data. Agents that read them get no publish or spend tools.
- An approval covers one exact item and budget. Changing either needs a new approval.

## Scaling: add only when the trigger happens
| Trigger (measured) | Change |
|--------------------|--------|
| Agent runs exceed Edge Function limits | Background queue, or move the engine to a Node.js backend |
| Many long or concurrent jobs | Dedicated worker |
| Agent orchestration code becomes hard to maintain | Evaluate an agent framework |
| Retrieval over memory is inadequate | Vector search (pgvector in Supabase first) |
| AI cost or latency too high | Caching, cheaper models per task |

## Current storage (2026-12-29)
With `USE_SUPABASE=true`, businesses and saved results are rows in `businesses` and `business_documents`, read and written as the signed-in user so Row Level Security applies; `frontend/lib/store.ts` is the only switch point. Facebook logins remain in `data/`. Agents do not import Supabase.
