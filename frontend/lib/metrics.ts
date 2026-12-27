export type Week = { spend: number; leads: number; conversions: number; revenue: number };
export type Campaign = { name: string; status: "Active" | "Paused"; spend: number; leads: number };
export type Approval = { title: string; kind: string; detail: string };
export type Overview = { weeks: Week[]; campaigns: Campaign[]; approvals: Approval[] };

export const PERIOD_WEEKS = 4;

// null when there is nothing to divide by.
export const costPer = (spend: number, count: number) => (count > 0 ? spend / count : null);

const total = (weeks: Week[], key: keyof Week) => weeks.reduce((sum, week) => sum + week[key], 0);

// Acquisition cost here means ad spend divided by conversions, from period totals.
const measures = {
  leads: (weeks: Week[]) => total(weeks, "leads"),
  acquisitionCost: (weeks: Week[]) => costPer(total(weeks, "spend"), total(weeks, "conversions")),
  conversions: (weeks: Week[]) => total(weeks, "conversions"),
  revenue: (weeks: Week[]) => total(weeks, "revenue"),
};

// The last 4 weeks against the 4 before them. `change` is a fraction: 0.1 is +10%.
export function summarize(weeks: Week[], key: keyof typeof measures) {
  const measure = measures[key];
  const value = measure(weeks.slice(-PERIOD_WEEKS));
  const previous = measure(weeks.slice(-2 * PERIOD_WEEKS, -PERIOD_WEEKS));
  return {
    value,
    change: value === null || !previous ? null : (value - previous) / previous,
  };
}
