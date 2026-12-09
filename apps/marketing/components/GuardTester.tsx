"use client";

import { useState } from "react";
import { Sql } from "./Sql";

const PRESETS: [string, string][] = [
  ["A normal question", "SELECT plan, COUNT(*) FROM subscriptions\nWHERE cancelled_at > now() - interval '90 days'\nGROUP BY plan;"],
  ["Drop a table", "DROP TABLE customers;"],
  ["Sneak a second statement", "SELECT 1; DELETE FROM orders;"],
  ["Lock some rows", "SELECT * FROM inventory\nWHERE sku = 'A-100' FOR UPDATE;"],
  ["Sleep the server", "SELECT pg_sleep(600);"],
  ["Hide a write in a CTE", "WITH gone AS (\n  DELETE FROM sessions RETURNING id\n)\nSELECT COUNT(*) FROM gone;"],
];

const WRITE = /\b(insert|update|delete|merge|drop|alter|create|truncate|grant|revoke|copy|call|do|vacuum|reindex|cluster|refresh|comment|security|set|reset|lock)\b/i;
const LOCKS = /\bfor\s+(update|share|no\s+key\s+update|key\s+share)\b/i;
const UNSAFE = /\b(pg_sleep\w*|pg_read_\w+|pg_write_\w+|pg_terminate_backend|pg_cancel_backend|lo_import|lo_export|dblink\w*|set_config|pg_reload_conf|xp_cmdshell|load_file|sleep|benchmark|waitfor)\s*\(/i;

function strip(sql: string) {
  return sql.replace(/--[^\n]*/g, " ").replace(/\/\*[\s\S]*?\*\//g, " ").replace(/'(?:[^']|'')*'/g, "''").replace(/"(?:[^"]|"")*"/g, '""');
}

function check(sql: string) {
  const s = strip(sql).trim();
  const statements = s.split(";").map((x) => x.trim()).filter(Boolean);
  const first = statements[0] ?? "";
  return [
    { rule: "Exactly one statement", ok: statements.length === 1, why: statements.length === 0 ? "Nothing to run." : `Found ${statements.length}.` },
    { rule: "Starts with SELECT or WITH", ok: /^(select|with)\b/i.test(first), why: `Starts with ${first.split(/\s+/)[0]?.toUpperCase() || "nothing"}.` },
    { rule: "No writes or DDL anywhere", ok: !WRITE.test(s), why: `Contains ${(s.match(WRITE)?.[0] ?? "").toUpperCase()}.` },
    { rule: "No row locks", ok: !LOCKS.test(s), why: `Contains ${(s.match(LOCKS)?.[0] ?? "").toUpperCase()}.` },
    { rule: "No unsafe functions", ok: !UNSAFE.test(s), why: `Calls ${(s.match(UNSAFE)?.[1] ?? "")}().` },
  ];
}

export default function GuardTester() {
  const [sql, setSql] = useState(PRESETS[1][1]);
  const [pi, setPi] = useState(1);
  const results = check(sql);
  const pass = results.every((r) => r.ok);

  return (
    <div className="win wide guard">
      <div className="win-bar">
        <span>TRY TO BREAK IT</span>
        <span className={`badge mono ${pass ? "pass" : "fail"}`}>{pass ? "WOULD RUN" : "BLOCKED"}</span>
      </div>
      <div className="win-body">
        <div className="chips" role="group" aria-label="Examples">
          {PRESETS.map(([l, q], i) => (
            <button key={l} className={`chip ${pi === i ? "on" : ""}`} onClick={() => { setSql(q); setPi(i); }}>{l}</button>
          ))}
        </div>
        <div className="guard-grid">
          <div className="guard-in">
            <label className="mono gl" htmlFor="guard-sql">STATEMENT · EDIT IT</label>
            <textarea id="guard-sql" className="mono" value={sql} spellCheck={false} rows={6} onChange={(e) => { setSql(e.target.value); setPi(-1); }} />
            <div className="guard-prev"><Sql code={sql || "-- type some SQL"} /></div>
          </div>
          <ol className="rules">
            {results.map((r) => (
              <li key={r.rule} className={r.ok ? "ok" : "no"}>
                <span className="mono mark">{r.ok ? "PASS" : "FAIL"}</span>
                <span><b>{r.rule}</b>{!r.ok && <em>{r.why}</em>}</span>
              </li>
            ))}
            <li className={`verdict-row ${pass ? "ok" : "no"}`}>
              <span className="mono mark">{pass ? "RUN" : "STOP"}</span>
              <span><b>{pass ? "Runs in a read-only transaction" : "Never reaches your database"}</b><em>{pass ? "5 s timeout · 1,000 row limit" : "The agent regenerates or tells you why."}</em></span>
            </li>
          </ol>
        </div>
        <p className="fine">A simplified version of the real guard, running in your browser. The real one also checks against your database’s own function catalog.</p>
      </div>
    </div>
  );
}
