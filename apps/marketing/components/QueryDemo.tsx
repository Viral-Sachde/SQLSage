"use client";

import { useState } from "react";
import { Sql } from "./Sql";

type D = "pg" | "my" | "ms";
const DIALECTS: [D, string][] = [["pg", "PostgreSQL"], ["my", "MySQL"], ["ms", "SQL Server"]];
type Metric = { label: string; b: number; a: number; bl: string; al: string };
type Case = { id: string; name: string; smell: string; before: Record<D, string>; after: Record<D, string>; why: string[]; metrics: Metric[] };

const same = (s: string): Record<D, string> => ({ pg: s, my: s, ms: s });
const ph = (tpl: string, pg: string, my: string, ms: string): Record<D, string> => ({
  pg: tpl.replace(/\{p\}/g, pg), my: tpl.replace(/\{p\}/g, my), ms: tpl.replace(/\{p\}/g, ms),
});

const CASES: Case[] = [
  {
    id: "page",
    name: "Deep pagination",
    smell: "OFFSET 200000",
    before: {
      pg: `SELECT *\nFROM orders\nORDER BY created_at DESC\nLIMIT 50 OFFSET 200000;`,
      my: `SELECT *\nFROM orders\nORDER BY created_at DESC\nLIMIT 50 OFFSET 200000;`,
      ms: `SELECT *\nFROM orders\nORDER BY created_at DESC\nOFFSET 200000 ROWS\nFETCH NEXT 50 ROWS ONLY;`,
    },
    after: {
      pg: `SELECT id, customer_id, total, created_at\nFROM orders\nWHERE created_at < $1  -- last row seen\nORDER BY created_at DESC\nLIMIT 50;`,
      my: `SELECT id, customer_id, total, created_at\nFROM orders\nWHERE created_at < ?  -- last row seen\nORDER BY created_at DESC\nLIMIT 50;`,
      ms: `SELECT TOP (50) id, customer_id, total, created_at\nFROM orders\nWHERE created_at < @cursor  -- last row seen\nORDER BY created_at DESC;`,
    },
    why: [
      "OFFSET makes the database read and throw away 200,000 rows to show 50.",
      "SELECT * drags every column over the wire, including ones the page never shows.",
      "Keyset pagination seeks straight to the cursor on the created_at index. Add id as a tiebreaker if timestamps repeat.",
    ],
    metrics: [
      { label: "TIME", b: 1840, a: 3, bl: "1,840 ms", al: "3 ms" },
      { label: "ROWS READ", b: 200050, a: 50, bl: "200,050", al: "50" },
    ],
  },
  {
    id: "date",
    name: "Function on a column",
    smell: "YEAR(created_at)",
    before: {
      pg: `SELECT COUNT(*)\nFROM orders\nWHERE EXTRACT(YEAR FROM created_at) = 2026\n  AND EXTRACT(MONTH FROM created_at) = 11;`,
      my: `SELECT COUNT(*)\nFROM orders\nWHERE YEAR(created_at) = 2026\n  AND MONTH(created_at) = 11;`,
      ms: `SELECT COUNT(*)\nFROM orders\nWHERE YEAR(created_at) = 2026\n  AND MONTH(created_at) = 11;`,
    },
    after: same(`SELECT COUNT(*)\nFROM orders\nWHERE created_at >= '2026-11-01'\n  AND created_at <  '2026-12-01';`),
    why: [
      "Wrapping created_at in a function hides it from the index, so every row gets checked.",
      "A half-open range is index-friendly: seek to the first row, stop at the last.",
      "Identical result, and the same SQL works in every dialect.",
    ],
    metrics: [
      { label: "TIME", b: 920, a: 4, bl: "920 ms", al: "4 ms" },
      { label: "ROWS READ", b: 2400000, a: 81000, bl: "2,400,000", al: "81,000" },
    ],
  },
  {
    id: "notin",
    name: "NOT IN trap",
    smell: "NOT IN (subquery)",
    before: same(`SELECT c.id, c.email\nFROM customers c\nWHERE c.id NOT IN (\n  SELECT o.customer_id FROM orders o\n);`),
    after: same(`SELECT c.id, c.email\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id\n);`),
    why: [
      "If a single orders.customer_id is NULL, NOT IN returns zero rows. No error, just a wrong answer.",
      "NOT EXISTS has no NULL trap and lets the planner use an anti-join.",
      "A correctness fix first. The speed is a bonus.",
    ],
    metrics: [
      { label: "TIME", b: 3100, a: 45, bl: "3,100 ms", al: "45 ms" },
      { label: "ROWS RETURNED", b: 0, a: 12408, bl: "0 (wrong)", al: "12,408" },
    ],
  },
  {
    id: "n1",
    name: "N+1 queries",
    smell: "500 calls per page",
    before: ph(`-- called once per order, 500 times a page\nSELECT *\nFROM order_items\nWHERE order_id = {p};`, "$1", "?", "@order_id"),
    after: ph(`SELECT oi.order_id, oi.product_id, oi.qty\nFROM order_items oi\nJOIN orders o ON o.id = oi.order_id\nWHERE o.customer_id = {p};`, "$1", "?", "@customer_id"),
    why: [
      "500 round trips per page view. Each one is quick; together they are not.",
      "One join returns the same rows in a single trip.",
      "SQLsage finds this from repeated statements in your query stats, not from your code.",
    ],
    metrics: [
      { label: "ROUND TRIPS", b: 500, a: 1, bl: "500", al: "1" },
      { label: "TIME", b: 640, a: 12, bl: "640 ms", al: "12 ms" },
    ],
  },
];

export default function QueryDemo() {
  const [ci, setCi] = useState(0);
  const [d, setD] = useState<D>("pg");
  const c = CASES[ci];

  return (
    <div className="win wide optimize">
      <div className="win-bar">
        <span>QUERY REWRITE</span>
        <div className="seg" role="group" aria-label="SQL dialect">
          {DIALECTS.map(([k, l]) => (
            <button key={k} className={d === k ? "on" : ""} onClick={() => setD(k)} aria-pressed={d === k}>{l}</button>
          ))}
        </div>
      </div>
      <div className="win-body">
        <div className="cases" role="tablist">
          {CASES.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={i === ci} className={`case ${i === ci ? "on" : ""}`} onClick={() => setCi(i)}>
              <b>{x.name}</b>
              <span className="mono">{x.smell}</span>
            </button>
          ))}
        </div>

        <div className="ba">
          <div className="pane before">
            <p className="mono pane-l"><span className="tagr">BEFORE</span> what your team wrote</p>
            <Sql code={c.before[d]} />
          </div>
          <div className="pane after">
            <p className="mono pane-l"><span className="tagg">AFTER</span> SQLsage rewrite</p>
            <Sql code={c.after[d]} />
          </div>
        </div>

        <div className="why-m">
          <ol className="why">
            {c.why.map((w, i) => (
              <li key={i}><span className="mono n">{i + 1}</span>{w}</li>
            ))}
          </ol>
          <div className="metrics">
            {c.metrics.map((m) => {
              const max = Math.max(m.b, m.a) || 1;
              return (
                <div key={m.label} className="metric">
                  <span className="mono ml">{m.label}</span>
                  <div className="mrow"><span className="mb r" style={{ width: `${Math.max(1.5, (m.b / max) * 100)}%` }} /><span className="mono mv">{m.bl}</span></div>
                  <div className="mrow"><span className="mb g" style={{ width: `${Math.max(1.5, (m.a / max) * 100)}%` }} /><span className="mono mv">{m.al}</span></div>
                </div>
              );
            })}
            <p className="fine">Sample timings on a 2.4M-row orders table.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
