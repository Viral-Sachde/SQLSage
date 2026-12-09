"use client";

import { useEffect, useState } from "react";

type Db = {
  id: string; name: string; env: string; color: string;
  tables: number; queries: string; crit: number; warn: number; info: number; top: string;
  box: [number, number]; path: string;
};

// Geometry in a 560 × 440 box. Agent square: x 220–340, y 160–280.
const DBS: Db[] = [
  { id: "pg", name: "PostgreSQL", env: "prod-eu", color: "#038CFF", tables: 142, queries: "18.4K", crit: 2, warn: 7, info: 4,
    top: "Sequential scan on orders, 2.4M rows, 1,240 calls a day", box: [20, 30], path: "M170 58 H250 V160" },
  { id: "my", name: "MySQL", env: "billing", color: "#FF8F14", tables: 64, queries: "6.1K", crit: 1, warn: 3, info: 5,
    top: "Using filesort on invoices: no index covers the ORDER BY", box: [390, 30], path: "M390 58 H310 V160" },
  { id: "ms", name: "SQL Server", env: "erp", color: "#FF63A5", tables: 311, queries: "41K", crit: 3, warn: 9, info: 6,
    top: "Implicit conversion on customer_code turns an index seek into a scan", box: [20, 354], path: "M170 382 H250 V280" },
  { id: "lite", name: "SQLite", env: "edge-app", color: "#22D17B", tables: 18, queries: "900", crit: 0, warn: 2, info: 1,
    top: "Foreign key column sync_jobs.device_id has no index", box: [390, 354], path: "M390 382 H310 V280" },
];

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

export default function HeroAgent() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setActive((a) => (a + 1) % DBS.length), 3600);
    return () => clearInterval(t);
  }, [auto]);

  const db = DBS[active];
  const total = db.crit + db.warn + db.info;

  return (
    <div className="agentwrap">
      <div className="amap">
        <svg viewBox="0 0 560 440" aria-hidden>
          {DBS.map((d, i) => (
            <g key={d.id}>
              <path d={d.path} fill="none" stroke={i === active ? d.color : "#131313"} strokeWidth={i === active ? 4 : 2} />
              <rect width="8" height="8" x="-4" y="-4" fill={d.color} className="packet">
                <animateMotion dur="2.2s" repeatCount="indefinite" begin={`-${i * 0.55}s`} path={d.path} />
              </rect>
              {i === active && (
                <rect width="10" height="10" x="-5" y="-5" fill="#131313" className="packet">
                  <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path={d.path} keyPoints="1;0" keyTimes="0;1" calcMode="linear" />
                </rect>
              )}
            </g>
          ))}
        </svg>

        {DBS.map((d, i) => (
          <button
            key={d.id}
            className={`anode ${i === active ? "on" : ""}`}
            style={{ left: pct(d.box[0], 560), top: pct(d.box[1], 440) }}
            onClick={() => { setActive(i); setAuto(false); }}
            aria-pressed={i === active}
          >
            <span className="sw" style={{ background: d.color }} />
            <span>
              {d.name}
              <small className="mono">{d.env}</small>
            </span>
          </button>
        ))}

        <div className="agent" aria-hidden>
          <div className="agent-in mono">
            <span>SQLSAGE</span>
            <b>AGENT</b>
            <i><span className="blink" />AUDITING</i>
          </div>
        </div>
      </div>

      <div className="readout" aria-live="polite">
        <div className="readout-bar mono">
          <span>{db.name.toUpperCase()} · {db.env}</span>
          <span className="ro">CONNECTED · READ-ONLY</span>
        </div>
        <div className="readout-body">
          <div className="stats">
            <div><b>{db.tables}</b><span className="mono">TABLES</span></div>
            <div><b>{db.queries}</b><span className="mono">QUERIES PROFILED</span></div>
            <div><b>{total}</b><span className="mono">FINDINGS</span></div>
          </div>
          <div className="sevbar" aria-label={`${db.crit} critical, ${db.warn} warnings, ${db.info} info`}>
            <i className="c" style={{ flexGrow: db.crit }} />
            <i className="w" style={{ flexGrow: db.warn }} />
            <i className="n" style={{ flexGrow: db.info }} />
          </div>
          <p className="topf"><span className="mono">TOP FINDING</span>{db.top}</p>
        </div>
      </div>
    </div>
  );
}
