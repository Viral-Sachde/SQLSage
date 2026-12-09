"use client";

import { useEffect, useRef, useState } from "react";
import { Sql } from "./Sql";

type Q = {
  id: string;
  chip: string;
  match: RegExp;
  text: string;
  scope: string;
  sql: string;
  blocked?: string;
  cols?: string[];
  rows?: string[][];
  note?: string;
};

const QUESTIONS: Q[] = [
  {
    id: "rev",
    chip: "Top customers by revenue",
    match: /revenue|top|best|biggest/i,
    text: "Who are our top 5 customers by revenue this year?",
    scope: "customers, orders",
    sql: `SELECT c.name, SUM(o.total) AS revenue
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.created_at >= date_trunc('year', now())
GROUP BY c.name
ORDER BY revenue DESC
LIMIT 5;`,
    cols: ["name", "revenue"],
    rows: [
      ["Northwind Labs", "412,300"],
      ["Halcyon Retail", "388,950"],
      ["Tessellate", "301,120"],
      ["Brightwell", "276,480"],
      ["Orbit & Co", "245,010"],
    ],
    note: "Joined on the verified foreign key orders.customer_id.",
  },
  {
    id: "late",
    chip: "Late shipments",
    match: /late|ship|deliver/i,
    text: "How many orders shipped late last month, by carrier?",
    scope: "orders, shipments",
    sql: `SELECT s.carrier, COUNT(*) AS late_orders
FROM shipments s
JOIN orders o ON o.id = s.order_id
WHERE s.shipped_at > o.promised_at
  AND s.shipped_at >= date_trunc('month', now()) - interval '1 month'
  AND s.shipped_at <  date_trunc('month', now())
GROUP BY s.carrier
ORDER BY late_orders DESC;`,
    cols: ["carrier", "late_orders"],
    rows: [
      ["DHL Express", "212"],
      ["FedEx Ground", "148"],
      ["UPS", "97"],
      ["Local courier", "31"],
    ],
    note: "“Late” means shipped_at is after promised_at. Change the definition if yours differs.",
  },
  {
    id: "churn",
    chip: "Cancellations by plan",
    match: /churn|cancel|plan|subscri/i,
    text: "Which plans lost the most subscribers this quarter?",
    scope: "subscriptions, plans",
    sql: `SELECT p.name AS plan, COUNT(*) AS cancelled
FROM subscriptions s
JOIN plans p ON p.id = s.plan_id
WHERE s.cancelled_at >= date_trunc('quarter', now())
GROUP BY p.name
ORDER BY cancelled DESC;`,
    cols: ["plan", "cancelled"],
    rows: [
      ["Starter", "184"],
      ["Team", "62"],
      ["Business", "17"],
    ],
    note: "Caveat: subscriptions.customer_id has no foreign key. That relationship is inferred (0.8), so treat customer-level joins with care.",
  },
  {
    id: "del",
    chip: "Delete all test accounts",
    match: /delete|drop|update|truncate|insert|remove|alter/i,
    text: "Delete all test accounts.",
    scope: "customers",
    sql: `DELETE FROM customers
WHERE email LIKE '%@test.local';`,
    blocked: "DELETE is not allowed. SQLsage runs one SELECT or WITH statement, inside a read-only transaction. Nothing was executed.",
  },
];

const STEPS = ["Scope", "Generate", "Validate", "Execute"];

export default function AskDemo() {
  const [q, setQ] = useState<Q | null>(null);
  const [done, setDone] = useState(0); // steps completed
  const [input, setInput] = useState("");
  const [miss, setMiss] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const run = (next: Q) => {
    clearTimeout(timer.current);
    setQ(next);
    setMiss(false);
    setDone(0);
    const limit = next.blocked ? 2 : 4; // blocked queries stop at validation
    let n = 0;
    const tick = () => {
      n += 1;
      setDone(n);
      if (n < limit + (next.blocked ? 1 : 0)) timer.current = setTimeout(tick, 520);
    };
    timer.current = setTimeout(tick, 420);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const hit = QUESTIONS.find((x) => x.match.test(input));
    if (!hit) {
      setMiss(true);
      return;
    }
    run(hit);
    setInput("");
  };

  const failedAt = q?.blocked && done >= 3 ? 2 : -1;
  const stepState = (i: number) => (i === failedAt ? "fail" : failedAt >= 0 && i > failedAt ? "idle" : i < done ? "ok" : i === done ? "active" : "idle");
  const finished = q && (q.blocked ? done >= 3 : done >= 4);

  return (
    <div className="win ask">
      <div className="win-bar">ASK YOUR DATA</div>
      <div className="win-body">
        <div className="chips" role="group" aria-label="Try a question">
          {QUESTIONS.map((x) => (
            <button key={x.id} className={`chip ${q?.id === x.id ? "on" : ""}`} onClick={() => run(x)}>
              {x.chip}
            </button>
          ))}
        </div>

        <div className="thread" aria-live="polite">
          {!q && <p className="hint mono">PICK A QUESTION OR TYPE YOUR OWN ↓</p>}
          {q && (
            <>
              <div className="msg-row">
                <span className="av" aria-hidden />
                <div className="bubble">{q.text}</div>
              </div>

              <ol className="steps">
                {STEPS.map((s, i) => (
                  <li key={s} className={`step ${stepState(i)}`}>
                    <span className="dot" />
                    <span className="mono">{s}</span>
                    {i === 0 && done > 0 && <em>{q.scope}</em>}
                    {i === 2 && done > 2 && !q.blocked && <em>read-only · single statement</em>}
                    {i === 2 && failedAt === 2 && <em>rejected</em>}
                    {i === 3 && done > 3 && <em>42 ms · limit 1,000 rows</em>}
                  </li>
                ))}
              </ol>

              {done >= 2 && (
                <div className={`sqlbox ${q.blocked ? "bad" : ""}`}>
                  <Sql code={q.sql} />
                </div>
              )}

              {finished && q.blocked && <div className="blocked mono">BLOCKED · {q.blocked}</div>}

              {finished && !q.blocked && q.cols && q.rows && (
                <div className="result">
                  <table>
                    <thead>
                      <tr>{q.cols.map((c) => <th key={c}>{c}</th>)}</tr>
                    </thead>
                    <tbody>
                      {q.rows.map((r, i) => (
                        <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="note">{q.note}</p>
                </div>
              )}
            </>
          )}
        </div>

        <form className="composer" onSubmit={submit}>
          <input
            value={input}
            onChange={(e) => { setInput(e.target.value); setMiss(false); }}
            placeholder="Ask about revenue, shipping, cancellations…"
            aria-label="Ask a question"
          />
          <button className="btn btn-ink" type="submit">Ask</button>
        </form>
        {miss && <p className="miss mono">THE DEMO KNOWS FOUR TOPICS: REVENUE, SHIPPING, CANCELLATIONS, DELETES. YOUR REAL DATABASE KNOWS EVERYTHING IN ITS SCHEMA.</p>}
      </div>
    </div>
  );
}
