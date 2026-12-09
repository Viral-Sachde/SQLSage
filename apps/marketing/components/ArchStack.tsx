"use client";

import { useState } from "react";

const L: { name: string; parts: string[]; c: string; d: string }[] = [
  { name: "Interfaces", parts: ["Web app", "CLI", "Node.js SDK"], c: "#FF63A5", d: "Three ways in, one engine underneath. Everything the UI does, the CLI and SDK can do too." },
  { name: "SQLsage core", parts: ["Introspection", "Metadata graph", "Query planning", "Guardrails"], c: "#FFD21F", d: "Reads the shape of your database into a versioned snapshot and a graph. Every statement passes the guard before it runs." },
  { name: "AI orchestration", parts: ["Schema analyst", "SQL agent", "Performance advisor", "Business analyst"], c: "#22D17B", d: "Specialised agents behind one provider interface. Hosted or local model: your choice." },
  { name: "Adapters", parts: ["PostgreSQL", "MySQL", "SQL Server", "SQLite", "+ yours"], c: "#00C2FF", d: "One small interface per engine. Write an adapter and the whole agent works on your data source." },
  { name: "Your database", parts: ["read-only role"], c: "#131313", d: "Untouched. SQLsage connects with a role that can read and nothing else." },
];

export default function ArchStack() {
  const [i, setI] = useState(1);
  return (
    <div className="arch">
      <div className="arch-layers">
        {L.map((l, k) => (
          <button key={l.name} className={`layer ${k === i ? "on" : ""}`} onClick={() => setI(k)} onMouseEnter={() => setI(k)} style={{ ["--c" as string]: l.c, ["--k" as string]: k }}>
            <span className="mono ln">L{k}</span>
            <b>{l.name}</b>
            <span className="lparts">{l.parts.map((p) => <i key={p} className="mono">{p}</i>)}</span>
          </button>
        ))}
      </div>
      <div className="arch-note" aria-live="polite" style={{ ["--c" as string]: L[i].c }}>
        <span className="mono">LAYER {i} · {L[i].name.toUpperCase()}</span>
        <p>{L[i].d}</p>
      </div>
    </div>
  );
}
