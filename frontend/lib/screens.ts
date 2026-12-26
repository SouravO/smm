// The dashboard screens in sidebar order. `slug` is the path after /b/<business>.
export const screens = [
  { slug: "", group: "Home", label: "Overview", purpose: "How the last four weeks went, and what needs you." },
  { slug: "analytics", group: "Home", label: "Analytics", purpose: "Cost per lead and acquisition cost over time." },
  { slug: "profile", group: "Plan", label: "Business profile", purpose: "Brand facts, products, audience, competitors and social accounts." },
  { slug: "research", group: "Plan", label: "Research", purpose: "Customer, market and competitor findings with their sources." },
  { slug: "strategy", group: "Plan", label: "Strategy", purpose: "Goals, offers and channels." },
  { slug: "content", group: "Create", label: "Content", purpose: "Drafts, versions and creatives." },
  { slug: "calendar", group: "Create", label: "Calendar", purpose: "Scheduled posts." },
  { slug: "approvals", group: "Create", label: "Approvals", purpose: "What is waiting for approval, and the history of decisions." },
  { slug: "campaigns", group: "Grow", label: "Campaigns", purpose: "Meta ad campaigns and their results." },
  { slug: "leads", group: "Grow", label: "Leads", purpose: "Captured leads and where they came from." },
  { slug: "settings", group: "", label: "Settings", purpose: "Meta connection and members." },
] as const;

export type ScreenSlug = (typeof screens)[number]["slug"];
