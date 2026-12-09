"use client";

import { useState } from "react";

type Policy = "none" | "schema" | "schema+results";
const POLICIES: [Policy, string][] = [["none", "Nothing"], ["schema", "Schema only"], ["schema+results", "Schema + results"]];

const ITEMS: { k: string; c: string; needs: Policy | "never" }[] = [
  { k: "Table and column names", c: "#038CFF", needs: "schema" },
  { k: "Types, keys and indexes", c: "#00C2FF", needs: "schema" },
  { k: "Row count estimates", c: "#22D17B", needs: "schema" },
  { k: "Query text from stats", c: "#FF8F14", needs: "schema" },
  { k: "Rows from your answers", c: "#FF63A5", needs: "schema+results" },
  { k: "Raw table data", c: "#e5002d", needs: "never" },
  { k: "Credentials", c: "#131313", needs: "never" },
];
const RANK: Record<Policy, number> = { none: 0, schema: 1, "schema+results": 2 };

export default function EgressSim() {
  const [pol, setPol] = useState<Policy>("schema");
  const [local, setLocal] = useState(false);
  const leaves = (n: Policy | "never") => !local && n !== "never" && RANK[pol] >= RANK[n];
  const out = ITEMS.filter((i) => leaves(i.needs));

  return (
    <div className="win wide egress">
      <div className="win-bar">
        <span>EGRESS POLICY</span>
        <span className="mono dim">SQLSAGE_EGRESS={local ? "n/a" : pol}</span>
      </div>
      <div className="win-body">
        <div className="eg-controls">
          <div className="seg load" role="group" aria-label="Egress policy">
            <span className="mono seg-l">SEND</span>
            {POLICIES.map(([k, l]) => (
              <button key={k} className={pol === k ? "on" : ""} onClick={() => setPol(k)} aria-pressed={pol === k} disabled={local}>{l}</button>
            ))}
          </div>
          <button className={`btn sm ${local ? "btn-green" : "btn-line"}`} onClick={() => setLocal((v) => !v)} aria-pressed={local}>
            {local ? "✓ Local model (Ollama)" : "Use a local model"}
          </button>
        </div>

        <div className="zones">
          <div className="zone home">
            <p className="mono zl">YOUR INFRASTRUCTURE</p>
            {ITEMS.filter((i) => !leaves(i.needs)).map((i) => (
              <span key={i.k} className="item"><i style={{ background: i.c }} />{i.k}{i.needs === "never" && <em className="mono">NEVER LEAVES</em>}</span>
            ))}
            {local && <span className="item model"><i style={{ background: "#22D17B" }} />Local model<em className="mono">IN HERE TOO</em></span>}
          </div>
          <div className="zone-arrow mono" aria-hidden>{out.length ? "→" : "×"}</div>
          <div className={`zone away ${out.length ? "" : "empty"}`}>
            <p className="mono zl">{local ? "NO EXTERNAL PROVIDER" : "MODEL PROVIDER"}</p>
            {out.map((i) => (
              <span key={i.k} className="item"><i style={{ background: i.c }} />{i.k}</span>
            ))}
            {!out.length && <p className="nothing mono">NOTHING LEAVES</p>}
          </div>
        </div>
        <p className="verdict-line mono"><b>{out.length}</b> of {ITEMS.length} kinds of data leave your network · raw table data and credentials: never</p>
      </div>
    </div>
  );
}
