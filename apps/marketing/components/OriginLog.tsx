"use client";

import { useState } from "react";

const LOG: { hash: string; tag: string; color: string; msg: string; body: string }[] = [
  { hash: "a3f9e21", tag: "init", color: "#e5002d", msg: "one slow query, three days of guessing",
    body: "It started the way it always does: a dashboard that used to load in a second took forty. Three engineers, three theories, nobody with the full picture of the schema. The query was fine. The missing index was the problem, and it took three days to see it." },
  { hash: "7c0d4b8", tag: "feat", color: "#038CFF", msg: "read the catalog, not the rows",
    body: "The first version did one thing: read the system catalogs and draw the database as it really is. Tables, keys, indexes, sizes. No row data, because you don't need rows to understand shape, and nobody should have to hand their data to a tool to get help." },
  { hash: "1e88f02", tag: "feat", color: "#FF8F14", msg: "draw verified and inferred relationships apart",
    body: "Real schemas lie by omission. Half the relationships live in column names, not constraints. SQLsage started drawing those too, dashed, with a confidence score and a reason. A guess is useful. A guess dressed up as a fact is dangerous." },
  { hash: "9b2a6c1", tag: "feat", color: "#FF63A5", msg: "an agent that audits, not just answers",
    body: "Answering questions was useful. Answering the questions nobody thought to ask was the point. The agent now walks the schema and the query stats on its own, ranks what costs you most, and writes the fix as SQL." },
  { hash: "d41f7aa", tag: "rule", color: "#131313", msg: "never write. ever.",
    body: "Every suggestion arrives as SQL you can read. Read-only credentials, read-only transactions, a validator in front of every statement. If SQLsage ever changes your database, it's a bug." },
  { hash: "HEAD", tag: "next", color: "#22D17B", msg: "every database, every service",
    body: "The adapter layer is the frontier: one interface, any engine. If it stores data and answers queries, the agent should be able to audit it." },
];

export default function OriginLog() {
  const [open, setOpen] = useState(0);
  return (
    <div className="glog">
      <div className="glog-bar mono"><span>$ git log --story sqlsage</span><span>{LOG.length} commits</span></div>
      <ol>
        {LOG.map((c, i) => {
          const isOpen = open === i;
          return (
            <li key={c.hash} className={isOpen ? "open" : ""}>
              <span className="rail" aria-hidden><i style={{ background: c.color }} /></span>
              <button onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}>
                <span className="mono hash" style={{ color: i === LOG.length - 1 ? "#22D17B" : undefined }}>{c.hash}</span>
                <span className="mono gtag" style={{ background: c.color, color: c.color === "#131313" || c.color === "#e5002d" ? "#fff" : "#131313" }}>{c.tag}</span>
                <span className="gmsg">{c.msg}</span>
                <span className="mono chev" aria-hidden>{isOpen ? "−" : "+"}</span>
              </button>
              {isOpen && <p className="gbody">{c.body}</p>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
