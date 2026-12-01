export interface Join {
  from: string;
  to: string;
  on: string;
  provenance: "verified" | "inferred";
  confidence?: number;
}

export interface Answer {
  question: string;
  keywords: string[];
  tables: string[];
  joins: Join[];
  assumptions: string[];
  sql: string;
  columns: string[];
  rows: (string | number)[][];
  numeric: number[];
  durationMs: number;
  summary: string;
  points: string[];
  caveats: string[];
}

export const ANSWERS: Answer[] = [
  {
    question: "Which customers generated the most revenue last quarter?",
    keywords: ["revenue", "customers", "quarter", "top"],
    tables: ["customers", "invoices"],
    joins: [{ from: "invoices", to: "customers", on: "invoices.customer_id = customers.id", provenance: "verified" }],
    assumptions: ["Revenue means paid invoices (paid_at is set)", "Last quarter is the previous calendar quarter"],
    sql: `select c.name,
       count(i.id)                 as invoices,
       sum(i.amount_cents) / 100.0 as revenue
from public.customers c
join public.invoices i on i.customer_id = c.id
where i.paid_at >= date_trunc('quarter', now()) - interval '3 months'
  and i.paid_at <  date_trunc('quarter', now())
group by c.name
order by revenue desc
limit 5`,
    columns: ["name", "invoices", "revenue"],
    rows: [
      ["Northwind Labs", 42, "$184,220.00"],
      ["Acme Freight", 37, "$151,904.50"],
      ["Halcyon Health", 29, "$122,375.25"],
      ["Orbit Retail", 31, "$98,010.00"],
      ["Juniper Bank", 18, "$87,440.75"],
    ],
    numeric: [1, 2],
    durationMs: 38,
    summary: "Revenue is concentrated in a small number of accounts.",
    points: [
      "The top five customers produced $643,950 in paid invoices last quarter, 31% of the total.",
      "Northwind Labs alone accounts for 9%, ahead of the next customer by $32,316.",
      "Invoice counts are similar across the top five, so the difference is driven by deal size rather than volume.",
    ],
    caveats: ["Refunds are not modelled in this schema, so figures are gross.", "All amounts are summed regardless of currency."],
  },
  {
    question: "What is our trial to paid conversion over the last 30 days?",
    keywords: ["trial", "conversion", "paid", "convert"],
    tables: ["subscriptions"],
    joins: [],
    assumptions: ["A trial converted if its subscription is currently active", "Trials are counted by trial_started_at"],
    sql: `select count(*) filter (where status = 'active') as converted,
       count(*)                                    as trials,
       round(100.0 * count(*) filter (where status = 'active') / count(*), 1) as conversion_pct
from public.subscriptions
where trial_started_at >= now() - interval '30 days'`,
    columns: ["converted", "trials", "conversion_pct"],
    rows: [[312, 1148, "27.2%"]],
    numeric: [0, 1, 2],
    durationMs: 12,
    summary: "27.2% of trials started in the last 30 days are now paying.",
    points: ["312 of 1,148 trials converted.", "Trials still in progress are counted as not converted, so the final rate will be higher."],
    caveats: ["There is no status history table, so a trial that converted and then canceled is counted as not converted."],
  },
  {
    question: "Which plans have the highest churn this year?",
    keywords: ["churn", "plans", "plan", "cancel", "canceled"],
    tables: ["plans", "subscriptions"],
    joins: [{ from: "subscriptions", to: "plans", on: "subscriptions.plan_id = plans.id", provenance: "verified" }],
    assumptions: ["Churn is the share of subscriptions canceled this calendar year"],
    sql: `select p.name                                                  as plan,
       count(*) filter (where s.canceled_at >= date_trunc('year', now())) as canceled,
       count(*)                                                as subscriptions,
       round(100.0 * count(*) filter (where s.canceled_at >= date_trunc('year', now())) / count(*), 1) as churn_pct
from public.subscriptions s
join public.plans p on p.id = s.plan_id
group by p.name
order by churn_pct desc`,
    columns: ["plan", "canceled", "subscriptions", "churn_pct"],
    rows: [
      ["Starter", 402, 1840, "21.8%"],
      ["Pro", 251, 1922, "13.1%"],
      ["Team", 74, 1031, "7.2%"],
      ["Enterprise", 3, 167, "1.8%"],
    ],
    numeric: [1, 2, 3],
    durationMs: 21,
    summary: "Churn falls sharply as plan size grows.",
    points: ["Starter churns at 21.8%, three times the Team plan.", "Enterprise churn is negligible at 1.8%."],
    caveats: ["subscriptions.plan_id has no index; this query scans the full table. See the Schema Advisor."],
  },
  {
    question: "How many events did each account generate this week?",
    keywords: ["events", "account", "accounts", "week", "activity", "active"],
    tables: ["accounts", "events"],
    joins: [{ from: "events", to: "accounts", on: "events.account_id = accounts.id", provenance: "inferred", confidence: 0.8 }],
    assumptions: ["This week starts on Monday", "events.account_id refers to accounts.id"],
    sql: `select a.name,
       count(*) as events
from public.events e
join public.accounts a on a.id = e.account_id
where e.created_at >= date_trunc('week', now())
group by a.name
order by events desc
limit 5`,
    columns: ["name", "events"],
    rows: [
      ["Northwind Labs", "184,302"],
      ["Orbit Retail", "121,877"],
      ["Acme Freight", "98,415"],
      ["Juniper Bank", "61,020"],
      ["Halcyon Health", "44,688"],
    ],
    numeric: [1],
    durationMs: 412,
    summary: "Five accounts generated 510,302 events this week.",
    points: ["Northwind Labs is the most active account by a wide margin.", "Query time is dominated by scanning events by created_at."],
    caveats: [
      "This answer relies on an inferred relationship (events.account_id to accounts.id, 80% confidence). No foreign key enforces it.",
      "Events with a null account_id are excluded.",
    ],
  },
];

export function matchAnswer(q: string): Answer | null {
  const words = q.toLowerCase().split(/[^a-z_]+/).filter(Boolean);
  let best: Answer | null = null;
  let bestScore = 0;
  for (const a of ANSWERS) {
    const score = a.keywords.filter((k) => words.includes(k)).length;
    if (score > bestScore) (best = a), (bestScore = score);
  }
  return bestScore >= 2 || (best && q.trim().toLowerCase() === best.question.toLowerCase()) ? best : null;
}
