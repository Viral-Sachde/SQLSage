"use client";

import { useState } from "react";

type Cat = "Performance" | "Integrity" | "Scale" | "Hygiene" | "Security";
const CATS: [Cat, string][] = [
  ["Performance", "#FF63A5"], ["Integrity", "#038CFF"], ["Scale", "#FF8F14"], ["Hygiene", "#22D17B"], ["Security", "#FFD21F"],
];
type Check = [code: string, cat: Cat, name: string, finds: string, gives: string];

const CHECKS: Check[] = [
  ["Mi", "Performance", "Missing index", "Hot filters and joins with no index to serve them.", "CREATE INDEX statement"],
  ["Ui", "Performance", "Unused index", "Indexes with zero scans that still slow every write.", "DROP INDEX statement"],
  ["Di", "Performance", "Duplicate index", "Two indexes covering the same leading columns.", "Which one to keep"],
  ["Ss", "Performance", "Hot sequential scan", "Frequent queries that read the whole table.", "Index or rewrite"],
  ["So", "Performance", "Unindexed sort", "ORDER BY that sorts in memory or on disk.", "Covering index"],
  ["N1", "Performance", "N+1 pattern", "The same statement fired hundreds of times per request.", "One batched query"],
  ["Of", "Performance", "Deep OFFSET", "Pagination that reads and discards thousands of rows.", "Keyset rewrite"],
  ["Fn", "Performance", "Function on column", "WHERE clauses that hide a column from its index.", "Sargable rewrite"],
  ["Sa", "Performance", "SELECT * on wide table", "Queries pulling columns nobody reads.", "Column list"],
  ["Lk", "Performance", "Leading wildcard", "LIKE '%term' that no b-tree can serve.", "Trigram or full-text index"],
  ["Fk", "Integrity", "Unenforced relationship", "Columns that point at a table with no constraint.", "FOREIGN KEY … NOT VALID"],
  ["Pk", "Integrity", "Missing primary key", "Tables with no way to identify a row.", "Primary key proposal"],
  ["Uq", "Integrity", "Silent duplicates", "Values that should be unique and aren't.", "Dedupe query + unique index"],
  ["Ni", "Integrity", "NOT IN with NULLs", "Subqueries that return nothing when one NULL appears.", "NOT EXISTS rewrite"],
  ["Or", "Integrity", "Orphaned rows", "Children whose parent no longer exists.", "Count + cleanup query"],
  ["Tm", "Integrity", "Type mismatch join", "Joins across int and text that cast every row.", "Column type change"],
  ["Gr", "Scale", "Unbounded growth", "Tables growing with no retention rule.", "Retention + partition plan"],
  ["Pt", "Scale", "Unpartitioned time series", "Event tables where every query wants one month.", "Range partitioning"],
  ["Lc", "Scale", "Hot row locks", "Writers queueing behind long transactions.", "Shorter transaction shape"],
  ["Cp", "Scale", "Pool saturation", "Slow queries that hold connections hostage.", "Which query to fix first"],
  ["Rp", "Scale", "Reports on primary", "Heavy aggregates competing with live traffic.", "Replica or materialized view"],
  ["Bl", "Scale", "Table bloat", "Dead rows vacuum can't keep up with.", "Autovacuum settings"],
  ["Nm", "Hygiene", "Naming drift", "user_id here, userId there, uid elsewhere.", "Naming map"],
  ["Tz", "Hygiene", "Mixed timestamps", "Some columns with time zones, some without.", "Migration order"],
  ["Fl", "Hygiene", "Money as float", "Currency stored in floating point.", "numeric column change"],
  ["En", "Hygiene", "Free-text enums", "Status columns with 14 spellings of 'active'.", "Check constraint or enum"],
  ["Js", "Hygiene", "JSON junk drawer", "JSON columns holding fields every query filters on.", "Promoted columns"],
  ["Rl", "Security", "Over-privileged role", "App roles that can drop tables they only read.", "GRANT plan"],
  ["Pi", "Security", "Plain PII", "Email, phone and address columns with no masking.", "Column inventory"],
  ["Su", "Security", "Superuser app", "Applications connecting as an owner or superuser.", "Least-privilege role"],
];

export default function CheckMatrix() {
  const [filter, setFilter] = useState<Cat | null>(null);
  const [sel, setSel] = useState(0);
  const color = (c: Cat) => CATS.find(([k]) => k === c)![1];
  const cur = CHECKS[sel];

  return (
    <div className="matrix">
      <div className="mfilters" role="group" aria-label="Filter checks">
        <button className={`chip ${filter === null ? "on" : ""}`} onClick={() => setFilter(null)}>All {CHECKS.length}</button>
        {CATS.map(([c, col]) => (
          <button key={c} className={`chip ${filter === c ? "on" : ""}`} onClick={() => setFilter(filter === c ? null : c)}>
            <span className="sq" style={{ background: col }} />
            {c} {CHECKS.filter((x) => x[1] === c).length}
          </button>
        ))}
      </div>
      <div className="mgrid-wrap">
        <div className="mgrid">
          {CHECKS.map((x, i) => {
            const dim = filter && x[1] !== filter;
            return (
              <button
                key={x[0]}
                className={`cell ${i === sel ? "on" : ""} ${dim ? "dim" : ""}`}
                style={{ background: color(x[1]) }}
                onClick={() => setSel(i)}
                onMouseEnter={() => setSel(i)}
                onFocus={() => setSel(i)}
                aria-label={x[2]}
              >
                <i className="mono">{String(i + 1).padStart(2, "0")}</i>
                <b>{x[0]}</b>
              </button>
            );
          })}
        </div>
        <div className="mdetail" aria-live="polite">
          <div className="mdetail-top" style={{ background: color(cur[1]) }}>
            <i className="mono">{String(sel + 1).padStart(2, "0")} · {cur[1].toUpperCase()}</i>
            <b>{cur[0]}</b>
          </div>
          <div className="mdetail-body">
            <h3>{cur[2]}</h3>
            <p><span className="mono">FINDS</span>{cur[3]}</p>
            <p><span className="mono">YOU GET</span>{cur[4]}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
