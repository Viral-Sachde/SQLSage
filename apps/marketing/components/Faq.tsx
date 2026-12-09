"use client";

import { useState } from "react";

const QA: [string, string, string][] = [
  ["Does SQLsage ever change my database?", "No. It connects with a read-only role, runs inside read-only transactions and checks every statement before it’s sent. Fixes arrive as SQL you run yourself.", "#FF63A5"],
  ["Which databases does it work with?", "Any database or data service with an adapter. The adapter interface is small on purpose, so adding a new engine is a weekend, not a quarter.", "#038CFF"],
  ["Does my data leave my servers?", "Only what your egress policy allows: nothing, schema only, or schema plus query results. With a local model, nothing leaves at all.", "#22D17B"],
  ["Which AI model does it use?", "Your choice. A hosted model through the provider interface, or a local one through Ollama.", "#FFD21F"],
  ["Is it safe to point at production?", "That’s what it’s built for. Use a read-only role, ideally on a replica, and keep the default timeouts and row limits.", "#FF8F14"],
  ["Can I run it in CI?", "Yes. Every CLI command takes --json, so you can fail a build when a migration introduces a new critical finding.", "#00C2FF"],
];

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq">
      {QA.map(([q, a, c], i) => {
        const on = open === i;
        return (
          <div key={q} className={`fq ${on ? "on" : ""}`} style={{ ["--c" as string]: c }}>
            <button onClick={() => setOpen(on ? -1 : i)} aria-expanded={on}>
              <span className="mono fn">Q{i + 1}</span>
              <b>{q}</b>
              <span className="mono fx" aria-hidden>{on ? "−" : "+"}</span>
            </button>
            {on && <p>{a}</p>}
          </div>
        );
      })}
    </div>
  );
}
