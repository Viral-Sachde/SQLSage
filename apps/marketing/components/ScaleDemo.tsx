"use client";

import { useState } from "react";

const LEVELS = [1, 5, 10, 50];
type Q = { name: string; sql: string; before: number[]; after: number[]; why: string; fix: string };
const QS: Q[] = [
  { name: "orders_by_customer", sql: "SELECT … FROM orders WHERE customer_id = ?", before: [413, 980, 2400, 30000], after: [0.8, 0.9, 1.1, 2.4],
    why: "Sequential scan over 2.4M rows. Every extra user is another full read, so CPU runs out first.", fix: "Composite index on (customer_id, created_at)" },
  { name: "revenue_dashboard", sql: "SELECT SUM(total) … GROUP BY day", before: [1200, 2900, 7800, 30000], after: [40, 42, 45, 60],
    why: "Re-aggregates every order on the primary at each page load, competing with checkout.", fix: "Materialized view refreshed every 5 minutes, read from a replica" },
  { name: "decrement_stock", sql: "UPDATE inventory SET qty = qty - 1 …", before: [4, 9, 140, 4200], after: [3, 4, 7, 22],
    why: "Hot SKUs are locked inside long transactions, so writers queue behind each other.", fix: "One-statement update with a qty > 0 guard; no read-then-write" },
  { name: "customer_search", sql: "… WHERE name LIKE '%term%'", before: [260, 610, 1500, 9000], after: [9, 10, 12, 19],
    why: "A leading wildcard can't use a b-tree index, so search scans the whole table.", fix: "Trigram or full-text index on name" },
  { name: "insert_event", sql: "INSERT INTO events_log …", before: [2, 3, 6, 40], after: [2, 2, 3, 6],
    why: "Holds up. Slows once one huge table outgrows vacuum.", fix: "Monthly partitions with a retention rule" },
];
const CPU = { before: [38, 71, 96, 100], after: [12, 21, 34, 72] };
const POOL = { before: [22, 64, 100, 100], after: [9, 18, 31, 70] };

const status = (ms: number) => (ms >= 30000 ? "TIMEOUT" : ms >= 2000 ? "FAIL" : ms >= 200 ? "SLOW" : "OK");
const fmt = (ms: number) => (ms >= 30000 ? "> 30 s" : ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : ms >= 10 ? `${Math.round(ms)} ms` : `${ms.toFixed(1)} ms`);
const w = (ms: number) => Math.max(2, Math.min(100, (Math.log10(ms * 2) / Math.log10(60000)) * 100));

export default function ScaleDemo() {
  const [li, setLi] = useState(0);
  const [plan, setPlan] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const mode = plan ? "after" : "before";

  const fails = QS.filter((q) => ["FAIL", "TIMEOUT"].includes(status(q[mode][li])));
  const firstBreak = LEVELS.findIndex((_, i) => QS.some((q) => ["FAIL", "TIMEOUT"].includes(status(q[mode][i]))));
  const breaker = firstBreak >= 0 ? QS.find((q) => ["FAIL", "TIMEOUT"].includes(status(q[mode][firstBreak]))) : null;
  const cpu = CPU[mode][li], pool = POOL[mode][li];

  return (
    <div className="win wide stress">
      <div className="win-bar">
        <span>LOAD TEST</span>
        <span className="mono dim">TOP 5 QUERIES BY TOTAL TIME</span>
      </div>
      <div className="win-body">
        <div className="controls">
          <div className="seg load" role="group" aria-label="Traffic multiplier">
            <span className="mono seg-l">TRAFFIC</span>
            {LEVELS.map((l, i) => (
              <button key={l} className={li === i ? "on" : ""} onClick={() => setLi(i)} aria-pressed={li === i}>{l}×</button>
            ))}
          </div>
          <button className={`btn ${plan ? "btn-green" : "btn-line"} sm`} onClick={() => setPlan((v) => !v)} aria-pressed={plan}>
            {plan ? "✓ SQLsage plan applied" : "Apply SQLsage plan"}
          </button>
        </div>

        <div className={`verdict mono ${breaker ? "bad" : "good"}`} aria-live="polite">
          {breaker
            ? <>BREAKS FIRST AT {LEVELS[firstBreak]}× · {breaker.name}</>
            : <>HOLDS AT 50× · NO QUERY FAILS</>}
          <span>{fails.length} OF 5 FAILING AT {LEVELS[li]}×</span>
        </div>

        <div className="gauges">
          {[["CPU", cpu], ["CONNECTION POOL", pool]].map(([l, v]) => (
            <div key={l as string} className="gauge">
              <span className="mono">{l}</span>
              <div className="gtrack"><span className={(v as number) >= 95 ? "r" : (v as number) >= 70 ? "y" : "g"} style={{ width: `${v}%` }} /></div>
              <b className="mono">{v}%</b>
            </div>
          ))}
        </div>

        <div className="qrows">
          {QS.map((q) => {
            const ms = q[mode][li];
            const s = status(ms);
            const isOpen = open === q.name;
            return (
              <div key={q.name} className={`qrow s-${s} ${isOpen ? "open" : ""}`}>
                <button className="qhead" onClick={() => setOpen(isOpen ? null : q.name)} aria-expanded={isOpen}>
                  <span className="qn"><b className="mono">{q.name}</b><em className="mono">{q.sql}</em></span>
                  <span className="qbar"><span style={{ width: `${w(ms)}%` }} /></span>
                  <span className="mono qv">{fmt(ms)}</span>
                  <span className="mono qs">{s}</span>
                </button>
                {isOpen && (
                  <div className="qbody">
                    <p><span className="mono">WHY</span>{q.why}</p>
                    <p><span className="mono">FIX</span>{q.fix}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <p className="fine">p95 latency per query. Sample model; SQLsage builds yours from your query stats and table sizes. Click a row for the reason and the fix.</p>
      </div>
    </div>
  );
}
