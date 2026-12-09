"use client";

import { useEffect, useState } from "react";

const STEPS: { name: string; color: string; line: string; out: string[] }[] = [
  { name: "Connect", color: "#038CFF", line: "A read-only role. Nothing else.",
    out: ["$ sqlsage inspect --url $SQLSAGE_DATABASE_URL", "✓ connected as sage_readonly", "✓ default_transaction_read_only = on", "✓ statement_timeout = 5000ms"] },
  { name: "Profile", color: "#FF8F14", line: "Catalogs and query stats. Never rows.",
    out: ["reading catalogs …… 142 tables, 1,108 columns", "reading keys ……… 96 foreign keys, 31 inferred", "reading stats …… 18,412 statements", "row data read …… 0"] },
  { name: "Reason", color: "#FF63A5", line: "The agent weighs cost, risk and evidence.",
    out: ["scoring 30 checks against the schema", "ranking by total time × call count", "labelling: measured · inferred · estimated", "drafting fixes as SQL"] },
  { name: "Report", color: "#22D17B", line: "Ranked findings, each with its fix.",
    out: ["2 critical · 7 warnings · 4 info", "health 51 → 94 if the plan is applied", "fixes: 4 indexes, 2 rewrites, 1 constraint", "applied automatically: 0"] },
];

export default function Pipeline() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setI((v) => (v + 1) % STEPS.length), 3200);
    return () => clearInterval(t);
  }, [auto]);
  const s = STEPS[i];

  return (
    <div className="pipe">
      <ol className="pipe-steps">
        {STEPS.map((x, k) => (
          <li key={x.name}>
            <button className={k === i ? "on" : k < i ? "done" : ""} onClick={() => { setI(k); setAuto(false); }} style={{ ["--c" as string]: x.color }}>
              <span className="mono pn">0{k + 1}</span>
              <b>{x.name}</b>
              <span className="pl">{x.line}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="pipe-term" aria-live="polite">
        <div className="pipe-bar mono" style={{ background: s.color }}>
          <span>STEP 0{i + 1} · {s.name.toUpperCase()}</span>
          <span>{auto ? "AUTO" : "PAUSED"}</span>
        </div>
        <pre className="mono" key={i}>
          {s.out.map((l, k) => <span key={k} style={{ animationDelay: `${k * 0.12}s` }}>{l}{"\n"}</span>)}
        </pre>
      </div>
    </div>
  );
}
