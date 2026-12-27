# Dashboard screen plan

Style: restrained and editorial: neutral greys, one petrol accent for data, focus and current page, Schibsted Grotesk, hairlines and space instead of cards. No gradients, glows or pill badges. Aceternity UI for the sidebar; shadcn/ui for tables and buttons. Free Aceternity components only.

All screens sit under `/b/[businessId]/` except sign-in. "Real data" names the tasks in `../.ai/TASKS.md` that connect a screen to the backend.

| Task | Screen (route) | Shows | Main actions | Real data |
|------|----------------|-------|--------------|-----------|
| F3 | Overview (`/`) | Qualified leads, CAC, conversions, revenue; pending approvals | Jump to work | M5, M18 |
| F4 | Business profile (`profile`) | Brand facts, products, audience, competitors, social accounts | Edit | M6 |
| F5 | Research (`research`), Strategy (`strategy`) | Findings with sources; goals, offers, channels | Run agent, save | M8, M9 |
| F6 | Content (`content`), Calendar (`calendar`) | Drafts, versions, creatives; schedule | Edit, send for approval | M10, M11, M14 |
| F7 | Approvals (`approvals`) | Exact item and budget; audit history | Approve, reject | M12 |
| F8 | Campaigns (`campaigns`), Leads (`leads`), Analytics (`analytics`) | Campaign table, lead list, CPL/CAC trends | Filter; pause or change (needs approval) | M15 to M18 |
| F9 | Settings (`settings`), Sign-in (`/sign-in`) | Meta connection, members | Connect, invite | M3, M13 |

Built: F3 (Overview, shows "No data yet" until results are pulled) and `/businesses` (add businesses, connect Facebook, assign a Page and ad account). `/businesses` sits outside `/b/`.

## Rules for every screen
- No sample data. A screen without real data says so.
- Buttons that would publish, spend or call AI are disabled and say why. Nothing pretends to succeed.
- Each screen has loading, empty and error states.
- Add shadcn components only when a screen needs them. Charts are chosen at F8.

## Licence
Aceternity's [licensing page](https://ui.aceternity.com/licence) is written for the paid tier and does not state separate terms for free components. It allows use in web apps and forbids redistributing source files. Keep this repository private.
