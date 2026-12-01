import type { Recommendation } from "@sqlsage/shared";

export interface Metric {
  name: string;
  value: string;
  delta: string;
  direction: "up" | "down";
  good: boolean;
  series: number[];
  unit: string;
  why: string;
  sql: string;
}

export const USE_CASES = ["B2B SaaS subscription product", "Usage-based developer platform"] as const;
export type UseCase = (typeof USE_CASES)[number];

export const USE_CASE_RECS: Record<UseCase, Recommendation[]> = {
  "B2B SaaS subscription product": [
    {
      id: "uc:status-history", kind: "data-model", severity: "medium", evidence: "speculative", tables: ["public.subscriptions"],
      title: "Add subscription_status_history",
      rationale: "Only the current status is stored, so conversions that later churned are invisible and churn timing cannot be measured. A history table keyed by subscription and effective date makes conversion and churn analysis exact.",
      sql: "create table public.subscription_status_history (\n  subscription_id uuid not null references public.subscriptions (id),\n  status text not null,\n  effective_at timestamptz not null default now(),\n  primary key (subscription_id, effective_at)\n);",
    },
    {
      id: "uc:refunds", kind: "data-model", severity: "low", evidence: "speculative", tables: ["public.invoices", "public.payments"],
      title: "Model refunds and credit notes",
      rationale: "Revenue questions currently report gross amounts. If refunds happen in your billing provider, storing them lets SQLsage report net revenue. Skip this if refunds are rare.",
    },
    {
      id: "uc:mrr", kind: "data-model", severity: "info", evidence: "speculative", tables: ["public.subscriptions", "public.plans"],
      title: "Consider a monthly MRR snapshot",
      rationale: "MRR can be derived from subscriptions and plans today, but a monthly snapshot table makes historical MRR, expansion and contraction cheap to query and stable over time.",
    },
  ],
  "Usage-based developer platform": [
    {
      id: "uc:usage-rollup", kind: "performance", severity: "medium", evidence: "speculative", tables: ["public.events"],
      title: "Roll up events into daily usage",
      rationale: "Usage billing and dashboards will repeatedly aggregate 8.2M events. A daily usage table per account and event type keeps those queries fast and makes billing auditable.",
      sql: "create table public.daily_usage (\n  account_id uuid not null,\n  day date not null,\n  type text not null,\n  quantity bigint not null,\n  primary key (account_id, day, type)\n);",
    },
    {
      id: "uc:events-fk", kind: "relationship", severity: "low", evidence: "speculative", tables: ["public.events", "public.accounts"],
      title: "Enforce events.account_id",
      rationale: "Usage is billed per account, so orphaned events would be unbillable. Declaring the foreign key (NOT VALID first) protects new rows without locking the table.",
    },
  ],
};

export const METRICS: Metric[] = [
  {
    name: "Trial to paid conversion", value: "27.2%", delta: "+3.1 pts", direction: "up", good: true, unit: "%",
    series: [21.4, 22.0, 21.7, 23.1, 24.0, 23.6, 25.2, 26.1, 25.8, 27.2],
    why: "The clearest signal of product fit for a trial-led subscription business.",
    sql: "select date_trunc('week', trial_started_at) as week,\n       round(100.0 * count(*) filter (where status = 'active') / count(*), 1) as conversion_pct\nfrom public.subscriptions\ngroup by 1\norder by 1",
  },
  {
    name: "Net revenue retention", value: "112%", delta: "+4 pts", direction: "up", good: true, unit: "%",
    series: [104, 105, 105, 106, 108, 107, 109, 110, 111, 112],
    why: "Shows whether existing customers grow faster than they churn.",
    sql: "with cohort as (\n  select c.account_id,\n         sum(i.amount_cents) filter (where i.paid_at >= now() - interval '13 months'\n                                       and i.paid_at <  now() - interval '12 months') as then_cents,\n         sum(i.amount_cents) filter (where i.paid_at >= now() - interval '1 month') as now_cents\n  from public.invoices i\n  join public.customers c on c.id = i.customer_id\n  group by c.account_id\n)\nselect round(100.0 * sum(coalesce(now_cents, 0)) / nullif(sum(then_cents), 0)) as nrr_pct\nfrom cohort\nwhere then_cents > 0",
  },
  {
    name: "Monthly churn", value: "2.4%", delta: "−0.3 pts", direction: "down", good: true, unit: "%",
    series: [3.1, 3.0, 2.9, 3.0, 2.8, 2.7, 2.7, 2.6, 2.7, 2.4],
    why: "Subscription health in one number. Pair with status history for precision.",
    sql: "select date_trunc('month', canceled_at) as month, count(*) as canceled\nfrom public.subscriptions\nwhere canceled_at is not null\ngroup by 1\norder by 1",
  },
  {
    name: "Average revenue per account", value: "$1,842", delta: "+$96", direction: "up", good: true, unit: "$",
    series: [1610, 1622, 1655, 1680, 1702, 1731, 1749, 1790, 1746, 1842],
    why: "Tracks whether growth comes from bigger accounts or simply more accounts.",
    sql: "select sum(i.amount_cents) / 100.0 / count(distinct c.account_id) as arpa\nfrom public.invoices i\njoin public.customers c on c.id = i.customer_id\nwhere i.paid_at >= date_trunc('month', now())",
  },
  {
    name: "Accounts at risk", value: "38", delta: "−6", direction: "down", good: true, unit: "",
    series: [55, 52, 51, 49, 47, 48, 44, 45, 44, 38],
    why: "Paying accounts with no events in 14 days. Uses the inferred events to accounts relationship.",
    sql: "select count(*) as at_risk\nfrom public.accounts a\nwhere not exists (\n  select 1 from public.events e\n  where e.account_id = a.id and e.created_at >= now() - interval '14 days'\n)",
  },
  {
    name: "Failed payment rate", value: "3.9%", delta: "+0.6 pts", direction: "up", good: false, unit: "%",
    series: [3.1, 3.2, 3.0, 3.3, 3.2, 3.4, 3.5, 3.3, 3.6, 3.9],
    why: "Involuntary churn is often the cheapest churn to fix.",
    sql: "select round(100.0 * count(*) filter (where status = 'failed') / count(*), 1) as failed_pct\nfrom public.payments\nwhere settled_at >= now() - interval '30 days'",
  },
];
