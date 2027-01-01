# Decisions

## Confirmed (by the user, 2026-12-26)
| Decision | Reason |
|----------|--------|
| Internal, multi-business platform | One system for businesses across industries |
| Success is leads, acquisition cost, conversions, sales, revenue | Social activity is only a means |
| POC → MVP → Production, one tested feature at a time | Validate before building more |
| Supabase-first: Next.js + TypeScript, Postgres, Auth, Storage, Edge Functions | Little infrastructure to run |
| npm | Chosen package manager |
| Agents are independent TypeScript modules, one folder each, with shared provider interfaces | Maintainable and movable |
| Agent engine independent of Supabase | Can move to a Node.js backend without a rewrite |
| Claude, OpenAI and mock providers, configured server-side | No model lock-in; testing without keys |
| No Docker, Kubernetes, LangChain or dedicated Node.js server initially; add later only if justified | Avoid unneeded complexity |
| Human approval for real spend and external publishing | Protect money and brands |
| Never fabricate business data or results | Decisions must rest on real evidence |
| Workspace isolation | Protect each business's data |
| Vendor permitted original skill source after review; adapt to TypeScript | No dependency on the GitHub repository |
| `AGENTS.md` and `.ai/` are shared context for Claude Code, Codex and OpenCode | One source of truth |
| Commit and next task only after approval | User keeps control |
| Claude is called through the official `@anthropic-ai/sdk` (recommended; user proceeded to P2) | Retries, timeouts, typed errors and types; runs on Node and Deno |
| Dashboard UI: Aceternity UI (free components) with shadcn/ui, restrained style | Chosen by the user; tables and forms must stay readable |
| Supabase MCP server, scoped to one project, with write access; Supabase agent skills installed | Lets coding tools work with the database and functions |
| Screens show clearly labelled sample data until real data exists | Realistic layouts without passing off fabricated results |
| Frontend screens are built ahead of the POC | User's choice |
| Sidebar always open, grouped links | Hover-to-expand was awkward |
| Neutral greys with one petrol accent, Schibsted Grotesk, hairlines instead of cards | The user found the indigo, card-grid design generic |
| Sample money is shown in USD (an assumption) | No country or currency has been chosen |
| Acquisition cost on screen means ad spend divided by conversions | One stated definition, calculated in code |
| Until the MVP, a dummy login replaces Supabase sign-in | User's choice |
| Gemini is used for POC testing, through the Interactions API with plain `fetch`, stateless | The user has only a Gemini key; Google recommends this API for new code |
| Gemini free tier gets synthetic data only | Google may use and human-review free-tier prompts, so real business data (P15) needs the paid tier or another provider |

| "Connect Facebook" is built into the app now, for local use, with tokens in a gitignored file (2026-12-27) | User chose the in-app way; no database yet |

| Sample data is removed; businesses are added in the app and saved in `data/businesses.json`. Replaces the sample-data decisions above (2026-12-27) | The user wants their own companies |

## Proposed by the architect, accepted when P1 was started (2026-12-26)
| Decision | Reason |
|----------|--------|
| POC runs from a local command with data in files | Tests the intelligence before building a platform |
| Tests with the built-in `node:test`; TypeScript and `@types/node` as the only dev dependencies | Fewest dependencies |
| Metrics calculated in code, not by the model | Accurate, testable numbers |
| Agents run in Next.js server code for now; Turbopack root is the repository | The dashboard needs to call them; revisit at M8 |
| On 2026-12-28 the owner allowed real account data on free-tier Gemini for the time being, and will enable billing later | Accepted risk: Google may keep and review it. Turn off with `GEMINI_ALLOW_FREE_TIER` |
| Competitor research reads public Instagram figures through Meta business discovery (2026-12-29) | Permitted source, free, no scraping |
| No Gemini Google Search grounding yet (2026-12-29) | Docs list it as unavailable on the free tier for this model, and its terms limit storing and analysing results, which a saved report does |
| Creative files are sent inline to the AI, capped at 14 MB, and not stored (2026-12-29) | Simplest; only the review is kept. Use the Files API for longer videos |
| Owner approved storing business data in the existing Supabase project (2026-12-29) | Needed before the app can be hosted |
| Results are stored as one JSON document per business and kind, each business owned by one user | Mirrors the former files; split into tables when something needs to query inside them |
| POC experiment launched manually in Ads Manager | No Meta integration needed to validate |

## Unresolved
| Question | Needed by |
|----------|-----------|
| Which business type for the synthetic data? | P4 |
| Official OpenAI SDK or plain `fetch`? | P3 |
| Which web search or fetch source for research? | P7a |
| Which permitted source for competitor ads? | P7b |
| Which skill to adapt first? | P9 |
| Which real business, and who authorizes its data? | P15 |
| Experiment budget, success metric and lead tracking? | P16 |
| Where do agents run in the MVP: Edge Functions or Next.js server code? | M8 |
| Which image generation provider? | M11 |
| Which country are we in? It affects Meta Muse access (Meta describes a US developer preview for Muse Spark) and privacy obligations. | M17, R7 |

## 2027-01-01: Facebook tokens
Tokens are encrypted by the app with `TOKEN_KEY` before they are saved, in the file or in Supabase. A lost key means connecting Facebook again.
