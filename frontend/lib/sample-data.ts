// SYNTHETIC sample data. These businesses and figures do not exist. Keep all of
// it in this file, so it is easy to remove when real data arrives. Money is USD.

export const businesses = [
  { id: "sample-perfume", name: "Sample Perfume Co." },
  { id: "sample-motors", name: "Sample Motors" },
];

export type Week = { spend: number; leads: number; conversions: number; revenue: number };
export type Campaign = { name: string; status: "Active" | "Paused"; spend: number; leads: number };
export type Approval = { title: string; kind: string; detail: string };
export type Overview = { weeks: Week[]; campaigns: Campaign[]; approvals: Approval[] };

// One row per week, oldest first: [spend, qualified leads, conversions, revenue].
const weeks = (rows: number[][]): Week[] =>
  rows.map(([spend, leads, conversions, revenue]) => ({ spend, leads, conversions, revenue }));

// Campaign spend and leads cover the last 4 weeks and add up to those weeks.
export const overviews: Record<string, Overview> = {
  "sample-perfume": {
    weeks: weeks([
      [900, 60, 18, 2600], [950, 64, 19, 2750], [1000, 70, 22, 3100], [980, 66, 20, 2900],
      [1050, 74, 23, 3300], [1100, 80, 25, 3600], [1150, 86, 27, 3900], [1200, 90, 29, 4200],
    ]),
    campaigns: [
      { name: "Discovery set", status: "Active", spend: 2000, leads: 160 },
      { name: "Gift season", status: "Active", spend: 1800, leads: 130 },
      { name: "Retargeting", status: "Paused", spend: 700, leads: 40 },
    ],
    approvals: [
      { title: "Gift set carousel", kind: "Post", detail: "Instagram, scheduled for Friday" },
      { title: "Raise Discovery set budget", kind: "Budget", detail: "Daily budget from $70 to $90" },
    ],
  },
  "sample-motors": {
    weeks: weeks([
      [1500, 40, 6, 30000], [1550, 42, 7, 35000], [1500, 38, 5, 26000], [1600, 45, 7, 36000],
      [1700, 44, 6, 31000], [1650, 41, 5, 27000], [1750, 46, 7, 36000], [1800, 49, 6, 32000],
    ]),
    campaigns: [
      { name: "Test drive booking", status: "Active", spend: 4000, leads: 150 },
      { name: "Showroom visits", status: "Active", spend: 2300, leads: 30 },
      { name: "Brand video", status: "Paused", spend: 600, leads: 0 },
    ],
    approvals: [],
  },
};
