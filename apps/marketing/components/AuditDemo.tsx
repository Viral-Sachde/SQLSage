"use client";

import { useEffect, useRef, useState } from "react";
import { Sql } from "./Sql";

type Sev = "critical" | "warning" | "info";
type Finding = { id: string; sev: Sev; title: string; where: string; basis: "MEASURED" | "INFERRED" | "ESTIMATED"; why: string; fix: string; impact: string };

const FINDINGS: Finding[] = [
  {
    id: "idx",
    sev: "critical",
    title: "Hot query scans the whole orders table",
    where: "orders.customer_id",
    basis: "MEASURED",
    why: "1,240 calls a day filter orders by customer_id. There is no index, so each call reads 2.4M rows. It is your slowest query by total time.",
    fix: `CREATE INDEX CONCURRENTLY orders_customer_created_idx
  ON orders (customer_id, created_at DESC);`,
    impact: "413 ms → under 1 ms per call",
  },
  {
    id: "fk",
    sev: "warning",
    title: "Relationship exists in the data, not in the schema",
    where: "subscriptions.customer_id",
    basis: "INFERRED",
    why: "Every value points at customers.id, but no foreign key enforces it. One bad delete leaves orphaned subscriptions and silently wrong churn numbers.",
    fix: `ALTER TABLE subscriptions
  ADD CONSTRAINT subscriptions_customer_fk
  FOREIGN KEY (customer_id) REFERENCES customers (id)
  NOT VALID;
-- then, off-peak:
ALTER TABLE subscriptions VALIDATE CONSTRAINT subscriptions_customer_fk;`,
    impact: "Orphans become impossible",
  },
  {
    id: "grow",
    sev: "warning",
    title: "Unbounded table with no retention",
    where: "events_log",
    basis: "ESTIMATED",
    why: "61M rows and growing about 6% a month, with no partitioning and no cleanup. Vacuum and backups slow down with it.",
    fix: `-- new table, partitioned monthly, then backfill and swap
CREATE TABLE events_log_v2 (LIKE events_log INCLUDING ALL)
  PARTITION BY RANGE (at);`,
    impact: "Drop a month in milliseconds",
  },
  {
    id: "dupes",
    sev: "warning",
    title: "Duplicate emails, no uniqueness rule",
    where: "customers.email",
    basis: "MEASURED",
    why: "312 customers share an email with another row. Every join on email double counts them.",
    fix: `CREATE UNIQUE INDEX CONCURRENTLY customers_email_uq
  ON customers (lower(email));
-- dedupe the 312 rows first`,
    impact: "Counts that add up",
  },
  {
    id: "unused",
    sev: "info",
    title: "Index nobody has used in 90 days",
    where: "orders_legacy_idx",
    basis: "MEASURED",
    why: "1.9 GB on disk, zero scans since the last stats reset, and it slows every write to orders.",
    fix: `DROP INDEX CONCURRENTLY orders_legacy_idx;`,
    impact: "−1.9 GB, faster writes",
  },
];

const PENALTY: Record<Sev, number> = { critical: 18, warning: 9, info: 4 };
const STEPS = ["Read catalogs", "Read query stats", "Score the gaps", "Draft fixes"];

export default function AuditDemo() {
  const [phase, setPhase] = useState(-1); // -1 idle, 0..3 running steps, 4 finished
  const [shown, setShown] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [plan, setPlan] = useState<string[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setShown(0);
    setOpen(null);
    setPlan([]);
    setPhase(0);
    STEPS.forEach((_, i) => timers.current.push(setTimeout(() => setPhase(i + 1), 500 + i * 550)));
    FINDINGS.forEach((_, i) => timers.current.push(setTimeout(() => setShown(i + 1), 2700 + i * 280)));
  };

  const done = phase >= 4 && shown === FINDINGS.length;
  const score = 100 - FINDINGS.filter((f) => !plan.includes(f.id)).reduce((n, f) => n + PENALTY[f.sev], 0);
  const toggle = (id: string) => setPlan((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <div className="win audit">
      <div className="win-bar">
        <span>AUDIT AGENT</span>
        <span className="mono dim">SAMPLE DATABASE</span>
      </div>
      <div className="win-body">
        <div className="agentbar">
          <button className="btn btn-ink" onClick={run} disabled={phase >= 0 && !done}>
            {phase < 0 ? "Run audit" : done ? "Run again" : "Auditing…"}
          </button>
          <ol className="agent-steps">
            {STEPS.map((s, i) => (
              <li key={s} className={phase > i ? "ok" : phase === i ? "active" : ""}>
                <span className="dot" />
                {s}
              </li>
            ))}
          </ol>
        </div>

        {phase < 0 && <p className="mono dim hint">THE AGENT READS CATALOGS AND QUERY STATS, NEVER YOUR ROWS. PRESS RUN.</p>}

        <div className="findings" aria-live="polite">
          {FINDINGS.slice(0, shown).map((f) => {
            const isOpen = open === f.id;
            const inPlan = plan.includes(f.id);
            return (
              <div key={f.id} className={`finding ${f.sev} ${isOpen ? "open" : ""} ${inPlan ? "planned" : ""}`}>
                <button className="finding-head" onClick={() => setOpen(isOpen ? null : f.id)} aria-expanded={isOpen}>
                  <span className={`sev mono ${f.sev}`}>{inPlan ? "PLANNED" : f.sev.toUpperCase()}</span>
                  <span className="ft">
                    {f.title}
                    <em className="mono">{f.where}</em>
                  </span>
                  <span className="chev" aria-hidden>{isOpen ? "−" : "+"}</span>
                </button>
                {isOpen && (
                  <div className="finding-body">
                    <p>{f.why}</p>
                    <Sql code={f.fix} />
                    <div className="finding-foot">
                      <span className="mono basis">{f.basis}</span>
                      <span className="mono impact">{f.impact}</span>
                      <button className={`btn sm ${inPlan ? "btn-line" : "btn-ink"}`} onClick={() => toggle(f.id)}>
                        {inPlan ? "Remove from plan" : "Add to fix plan"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {shown > 0 && (
          <div className="score">
            <div className="score-n mono">
              <strong>{score}</strong>
              <span>/100 HEALTH</span>
            </div>
            <div className="meter">
              <span style={{ width: `${score}%` }} className={score > 79 ? "g" : score > 54 ? "y" : "r"} />
            </div>
            <p className="mono dim small">
              {plan.length === 0
                ? "OPEN A FINDING, ADD FIXES TO A PLAN. SQLSAGE NEVER RUNS THEM."
                : `${plan.length} FIX${plan.length > 1 ? "ES" : ""} IN PLAN · YOU RUN THE SQL`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
