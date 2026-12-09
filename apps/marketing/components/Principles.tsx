"use client";

import { useState } from "react";

const P: { t: string; d: string; sql: string; c: string }[] = [
  { t: "Read, never write", d: "Read-only role, read-only transaction, validator in front.", sql: "CHECK (writes_to_your_db = 0)", c: "#FF63A5" },
  { t: "Show the evidence", d: "Every finding says whether it's measured, inferred or estimated.", sql: "CHECK (finding.basis IS NOT NULL)", c: "#038CFF" },
  { t: "Guesses look like guesses", d: "Inferred relationships are dashed and carry a confidence score.", sql: "CHECK (inferred → confidence < 1.0)", c: "#FF8F14" },
  { t: "You apply the fix", d: "Suggestions are SQL you can read, review and run yourself.", sql: "CHECK (auto_applied = false)", c: "#22D17B" },
  { t: "Your data stays home", d: "Self-hosted, with an egress policy you control.", sql: "CHECK (rows_uploaded = 0)", c: "#FFD21F" },
  { t: "Any engine", d: "One adapter interface between the agent and your data.", sql: "CHECK (engine IS ANY)", c: "#00C2FF" },
];

export default function Principles() {
  const [flip, setFlip] = useState<number[]>([]);
  const toggle = (i: number) => setFlip((f) => (f.includes(i) ? f.filter((x) => x !== i) : [...f, i]));
  return (
    <div className="pgrid">
      {P.map((p, i) => {
        const on = flip.includes(i);
        return (
          <button key={p.t} className={`ptile ${on ? "on" : ""}`} onClick={() => toggle(i)} aria-pressed={on} style={{ ["--c" as string]: p.c }}>
            <span className="mono pnum">0{i + 1}</span>
            {on ? (
              <code className="mono psql">{p.sql}</code>
            ) : (
              <>
                <b>{p.t}</b>
                <span className="pd">{p.d}</span>
              </>
            )}
            <span className="mono pflip">{on ? "← AS A PRINCIPLE" : "AS A CONSTRAINT →"}</span>
          </button>
        );
      })}
    </div>
  );
}
