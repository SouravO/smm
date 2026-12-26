# Project

## Vision
AI Marketing OS is an internal, multi-business, AI-powered performance marketing platform: an intelligent marketing department for businesses in different industries (for example perfume brands, car showrooms, e-commerce businesses and content creators).

## Objective
More qualified leads, customers and online sales at a lower customer acquisition cost.

**Success metrics:** qualified leads, customer acquisition cost, conversions, sales, revenue. Social media management supports these and is not a goal in itself. No numeric targets are set yet.

## Per-business context
Each business has its own context, products, audience, competitors, social accounts, strategies and performance history. None of it is shared with another business.

## Final capabilities
None are built. "First" is the stage where each one first appears.

| ID | Capability | First |
|----|------------|-------|
| C1 | Multi-business dashboard | MVP |
| C2 | Business intelligence and brand memory | POC |
| C3 | Customer and market research | POC |
| C4 | Competitor and advertising intelligence | POC |
| C5 | Marketing strategy generation | POC |
| C6 | Content ideas, scripts, captions and images | POC (text), MVP (images) |
| C7 | Conversion-focused ad creative | POC |
| C8 | Meta Ads campaign management and optimization | POC (analysis only), MVP |
| C9 | Instagram and Facebook scheduling and publishing | MVP |
| C10 | Human approval before publishing or spending | POC (manual), MVP (enforced) |
| C11 | Lead generation and conversion tracking | POC (manual), MVP |
| C12 | Campaign performance analytics | POC (basic), MVP |
| C13 | Continuous improvement from real results | POC (memory), Production |
| C14 | Meta Muse integration, if technically feasible | Production |
| C15 | Configurable AI providers (Claude, OpenAI) | POC |

## Stages
| Stage | Purpose | Exit criteria (proposed) |
|-------|---------|--------------------------|
| POC | Prove the core marketing intelligence works and learn the technology. Synthetic data first, then authorized real data. | The user judges outputs useful against a written rubric, and one approved experiment has been run and reviewed. |
| MVP | Dashboard, business workspaces, auth, persistent memory, Meta integrations, content management, approvals, conversion tracking. | A real business runs a full cycle (research → content → approval → campaign → tracked results) in the product. |
| Production | Better intelligence, optimization, automation, reliability, security, scale. | Set after the MVP. |

## Requirements
- Never fabricate business data or campaign results. Label synthetic data as synthetic.
- Real ad spend and external publishing need human approval.
- Business data, credentials and workspaces are protected and isolated.
- Use real business data only with authorization.
- The product must not depend on a third-party GitHub repository staying online.

## Out of scope
- Public or self-serve SaaS (the platform is internal).
- Unattended spending or publishing.
- Scraping or automation that breaks a platform's terms.

## External reference: Instagram agent skill
<https://github.com/Jakeschincariol/instagram-agent-skill>: Instagram-related Claude skills, templates and Python utilities. Use: review, vendor the permitted original source with version, provenance and license, then adapt useful parts to TypeScript with tests and attribution.

Preliminary check (2026-12-26, not a full review):
- MIT license, plugin version 1.0.0, commit `d03c56bb598be770c60b201f94237e5d1a4268a6`.
- A search of the Python files' imports and file, network and process calls showed standard library only and no network or subprocess use. The scripts do read and write local files.
- The skills and scripts have not all been read.
- The author reports the hook scorer catches weak hooks but barely beats chance at picking winners (AUC 0.56). Do not treat its score as a performance prediction.
