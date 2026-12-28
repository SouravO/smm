# Tasks

One task at a time, in order. Tick a task only when its **Verify** line passes. Capability IDs (C1 to C15) are in `PROJECT.md`. MVP and Production tasks will be refined when their stage starts.

## Setup
- [x] S1 Initialize structure, configuration and documentation. Verify: files exist in the repository.
- [x] S2 Record vision, architecture and roadmap. Verify: `.ai/` covers all 15 capabilities.

## Stage 1: POC

### Foundation
- [x] P1 TypeScript and test setup, provider interface, mock provider (C15). Verify: a test and a type check pass with no API key and no network.
- [ ] P2 Claude provider, selected by env (C15). Verify: tests with stubbed responses pass; one manual live call returns text and token usage; no key in git or logs.
- [x] P3a Gemini provider, selected by env (C15). Verify: tests with stubbed responses pass; one manual live call returns text and token usage; no key in git or logs.
- [ ] P3 OpenAI provider (C15). Verify: the same tests pass for it; switching `AI_PROVIDER` needs no code change.

### First agent
- [ ] P14a Read-only Meta pull with a test token, ahead of order (C8, C12). Verify: stubbed tests pass; a live pull matches Ads Manager; no token in output, git or logs.
- [x] P14b "Connect Facebook" on the Businesses page, ahead of order (C9). Local only, read-only, tokens in `data/`. Verify: offline tests pass; a live connect lists the chosen Pages and survives a restart; no token in git or the page.
- [x] P14c Live results and an analyst agent on each business's Overview, ahead of order (C8, C12). Read-only. Verify: offline tests pass; real data shows for each business; one real analysis (free-tier Gemini, allowed by the owner for now) cites only pulled figures; no token in saved data.
- [x] P14d Competitor research from public Instagram figures on each business's Research screen, ahead of order (C4). Verify: offline tests pass; a real run reads named competitors and links its findings to posts; invented links are dropped. Not market or ad research: P5, P7a and P7b stay open.
- [x] P14e Creative reviewer on each business's Content screen, ahead of order (C6, C7): an image, carousel or video plus caption against a fixed checklist. Verify: offline tests pass; in the app, planted faults in a synthetic poster are caught and planted instructions ignored; a 12 MB upload passes and one over 14 MB is refused; a video is read; a clean synthetic poster passes all checks; a two-slide carousel is read in file name order and its pay conflict is caught. P13 stays open.
- [ ] P14f Planner on each business's Calendar screen, ahead of order (C5, C6, C9): a draft week of posts and ad ideas from the owner's notes; nothing is scheduled. Verify: offline tests pass; live runs for BTB Hiring with no notes (no invented roles or pay), with one synthetic role (facts used exactly), and for Naattuvarthaanam (no research or ad account, Malayalam). Live runs not done: the free AI limit was used up. P11, P12, P13 and M14 stay open.
- [ ] P4 Synthetic business (labelled synthetic) and a research-quality rubric. Verify: the user approves both.
- [ ] P5 Research agent: customer and market research from supplied context, structured output (C3). Verify: tests pass on mock; a real run is scored against the rubric and the score recorded.
- [ ] P6 Business context as a separate input, plus a second synthetic business (C2). Verify: same agent gives business-specific results; a test shows neither prompt contains the other's data.
- [ ] P7a First read-only web research tool with cited sources (C3). Verify: every external claim has a source that opens; a page containing instructions does not change the agent's behavior.
- [ ] P7b Competitor and ad intelligence: competitors' offers, positioning and publicly visible ads (C4). Verify: every finding links to its source; observations are kept separate from guesses about performance, since public ads do not show results.

### Skills, memory, content
- [ ] P8 Full license and security review of the reference repo; vendor it at a fixed commit with license and provenance. Verify: review notes in `docs/`; files match the commit; nothing imports from `vendor/`.
- [ ] P9 Adapt one skill to TypeScript (chosen with the user). Verify: tests compare it with the original on sample inputs; attribution is included.
- [ ] P10 Per-business memory in local files: brand facts, decisions, feedback (C2, C13). Verify: feedback from one run changes the next; no cross-business reads.
- [ ] P11 Strategy agent: goals, audience, offers, channels, using research (C5). Verify: rubric score; every fact traces to context or a source.
- [ ] P12 Content agent: ideas, scripts, captions (C6). Verify: the user rates a sample set; no invented claims or numbers.
- [ ] P13 Ad creative variants with a stated hypothesis each (C7). Verify: each variant has audience, hook, offer, call to action and hypothesis.

### Analysis and experiment
- [ ] P14 Ad performance analysis from exported CSV; metrics computed in code, the model only explains them (C8, C12). Verify: computed CPL, CAC and conversion rate match a hand calculation; missing data is reported as missing.
- [ ] P15 Onboard one real business with written authorization; data stays in a gitignored folder. Verify: `git check-ignore` covers it; the user confirms authorization.
- [ ] P16 Define one marketing experiment: hypothesis, budget cap, success metric, lead tracking (C10, C11). Verify: user approval recorded before any spend.
- [ ] P17 User launches it manually in Meta Ads Manager; import and analyze results (C8, C11, C12). Verify: figures match Ads Manager.
- [ ] P18 POC review and go/no-go. Verify: decision recorded in `DECISIONS.md`.

## Frontend (pulled forward)
Screens show no data until the matching M tasks connect real data. Details: `docs/frontend-screens.md`.

- [x] F1 Aceternity setup and app shell. Verify: builds; every nav link and the business switcher work by mouse and keyboard, including at phone width.
- [x] F2 Record the screen plan. Verify: `docs/frontend-screens.md` exists.
- [x] F3 Overview screen. Verify: meets the screen rules.
- [ ] F4 Business profile screen. Verify: meets the screen rules.
- [ ] F5 Research and strategy screens. Verify: meets the screen rules.
- [ ] F6 Content and calendar screens. Verify: meets the screen rules.
- [ ] F7 Approvals screen. Verify: meets the screen rules.
- [ ] F8 Campaigns, leads and analytics screens. Verify: meets the screen rules.
- [ ] F9 Settings and sign-in screens. Verify: meets the screen rules.

## Stage 2: MVP

### Platform
- [ ] M1 Check current Meta requirements (app, business verification, permissions, app review) and start applications early. Verify: requirements and submission status recorded.
- [x] M2 Next.js app scaffold. Verify: builds and shows a page. Done early, at the user's request.
- [ ] M3 Supabase project and Auth, invite-only. Verify: only invited users can sign in.
- [ ] M4 Businesses and membership with RLS (C1). Verify: tests show a user cannot read or write another business.
- [ ] M5 Dashboard and business switcher (C1). Verify: two businesses show separate data.
- [ ] M6 Business profile, products, audience, competitors, social accounts (C2). Verify: create, edit, reload.
- [ ] M7 Persistent memory and file storage with isolation (C2). Verify: survives restart; RLS tests cover storage.
- [ ] M8 Choose where agents run; run the research agent from the app and save run history, token use and cost (C3). Verify: a run from the UI is stored under the right business; no key reaches the browser.

### Intelligence and content
- [ ] M9 Research, competitor and advertising intelligence, and strategy screens (C3, C4, C5). Verify: results are saved with sources.
- [ ] M10 Content library with drafts and versions (C6). Verify: edit and restore a version.
- [ ] M11 Image generation and creative assets (C6, C7). Verify: asset saved under the right business with its prompt and provider.
- [ ] M12 Approval workflow and audit log (C10). Verify: tests show unapproved or changed items cannot be published or spent.

### Meta and results
- [ ] M13 Connect Meta accounts per business, tokens encrypted (C8, C9). Verify: connect, disconnect, expired token handled.
- [ ] M14 Scheduling and publishing to Instagram and Facebook (C9). Verify: an approved test post publishes once; a retry does not duplicate it.
- [ ] M15 Read-only campaign and insights sync (C8, C12). Verify: totals match Ads Manager.
- [ ] M16 Create and change campaigns, paused by default, within budget caps (C8, C10). Verify: cannot activate or raise a budget without approval.
- [ ] M17 Lead capture and conversion tracking, with consent and privacy handling (C11). Verify: a test lead is attributed to its campaign.
- [ ] M18 Analytics dashboard: CPL, CAC, conversions, revenue (C12). Verify: matches hand calculation.

## Stage 3: Production
- [ ] R1 Agent evaluation set run on every prompt or model change (C13). Verify: a deliberate regression is caught.
- [ ] R2 Recommendations learned from campaign results (C13). Verify: each cites the results behind it.
- [ ] R3 Optimization suggestions, then limited automation inside approved caps (C8, C10). Verify: caps and stop switch tested; every action logged.
- [ ] R4 Security review: RLS, secrets, tokens, prompt injection, data retention and deletion. Verify: findings fixed or accepted in writing.
- [ ] R5 Monitoring, alerts, retries, backups. Verify: a forced failure alerts; a restore works.
- [ ] R6 Cost and performance tuning; add infrastructure only per the triggers in `ARCHITECTURE.md`. Verify: before and after measurements.
- [ ] R7 Meta Muse feasibility and, if useful, a provider for it (C14, C15). Verify: access confirmed for our account and region; passes the provider tests.
