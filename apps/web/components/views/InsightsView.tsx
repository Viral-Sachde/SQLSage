"use client";

import { useState } from "react";
import { validateReadOnlySql } from "@sqlsage/core";
import type { Ctx } from "../App";
import { METRICS } from "@/lib/usecases";
import { Sql } from "../Sql";
import { CopyButton, Icon, Sparkline } from "../ui";

const WEEKS = Array.from({ length: 10 }, (_, i) => `Week ${i + 1}`);

export default function InsightsView({ ctx }: { ctx: Ctx }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Business Insights</h1>
          <p className="page-sub">Metrics this schema can support for a <b>B2B SaaS subscription product</b>, each with its reason and validated SQL.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => ctx.go("ask")}>Ask a follow-up</button>
      </header>

      <div className="metric-grid">
        {METRICS.map((m) => {
          const v = validateReadOnlySql(m.sql);
          const fmt = (n: number) => (m.unit === "%" ? `${n}%` : m.unit === "$" ? `$${n.toLocaleString("en-US")}` : String(n));
          const isOpen = open === m.name;
          return (
            <article key={m.name} className="card metric">
              <header className="metric-head">
                <span className="label">{m.name}</span>
                <span className={v.ok ? "ok small" : "bad small"}>{v.ok ? "Validated" : "Invalid"}</span>
              </header>
              <div className="metric-main">
                <span className="metric-value">{m.value}</span>
                <Sparkline data={m.series} format={fmt} labels={WEEKS} />
              </div>
              <span className={`delta ${m.good ? "delta-good" : "delta-bad"}`}>
                <span aria-hidden="true">{m.direction === "up" ? "▲" : "▼"}</span> {m.delta}
                <span className="muted"> vs 10 weeks ago · {m.good ? "improving" : "worsening"}</span>
              </span>
              <p className="metric-why">{m.why}</p>
              <div className="metric-actions">
                <button type="button" className="link" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : m.name)}>
                  {isOpen ? "Hide SQL" : "View SQL"} <Icon name="arrow" size={13} />
                </button>
                {isOpen && <CopyButton text={m.sql} />}
              </div>
              {isOpen && <Sql code={m.sql} />}
            </article>
          );
        })}
      </div>
      <p className="muted small foot-note">Values shown are sample data for the demo. With a connected server, each metric runs its SQL under the same read-only guardrails.</p>
    </div>
  );
}
