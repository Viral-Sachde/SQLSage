"use client";

import type { Ctx } from "../App";
import { ANSWERS } from "@/lib/answers";
import { BarList, Evidence, Icon, Severity, Stat, formatBytes, formatNumber } from "../ui";

export default function Overview({ ctx }: { ctx: Ctx }) {
  const { snapshot, relationships, recs, go } = ctx;
  const verified = relationships.filter((r) => r.provenance === "verified").length;
  const inferred = relationships.length - verified;
  const withPk = snapshot.tables.filter((t) => t.primaryKey.length > 0).length;
  const unindexed = recs.filter((r) => r.kind === "index").length;
  const bySev = (s: string) => recs.filter((r) => r.severity === s).length;
  const totalRows = snapshot.tables.reduce((n, t) => n + (t.estimatedRows ?? 0), 0);
  const totalBytes = snapshot.tables.reduce((n, t) => n + (t.sizeBytes ?? 0), 0);

  const largest = [...snapshot.tables]
    .sort((a, b) => (b.estimatedRows ?? 0) - (a.estimatedRows ?? 0))
    .slice(0, 7)
    .map((t) => ({ id: t.id, label: t.name, value: t.estimatedRows ?? 0, detail: formatBytes(t.sizeBytes ?? 0) }));

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>{snapshot.database}</h1>
          <p className="page-sub">
            PostgreSQL · {snapshot.tables.length} tables · {formatNumber(totalRows)} rows · {formatBytes(totalBytes)} on disk
          </p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn-ghost" onClick={() => go("schema")}>View schema graph</button>
          <button type="button" className="btn btn-primary" onClick={() => go("ask")}>Ask a question</button>
        </div>
      </header>

      <section className="stats" aria-label="Summary">
        <Stat label="Tables" value={snapshot.tables.length} sub={`${withPk} with a primary key`} />
        <Stat label="Relationships" value={relationships.length} sub={<><b>{verified}</b> verified · <b>{inferred}</b> inferred</>} />
        <Stat label="Indexes" value={snapshot.indexes.length} sub={`${unindexed} join columns unindexed`} />
        <Stat label="Recommendations" value={recs.length} sub={<>{bySev("high")} high · {bySev("medium")} medium · {bySev("low") + bySev("info")} other</>} />
      </section>

      <div className="grid-2">
        <section className="card">
          <header className="card-head">
            <div>
              <h2>Largest tables</h2>
              <p className="card-sub">Estimated rows from pg_class statistics</p>
            </div>
          </header>
          <div className="card-body">
            <BarList items={largest} onSelect={(id) => go("schema", { table: id })} />
          </div>
        </section>

        <section className="card">
          <header className="card-head">
            <div>
              <h2>Needs attention</h2>
              <p className="card-sub">Highest-severity findings from the deterministic advisor</p>
            </div>
            <button type="button" className="link" onClick={() => go("advisor")}>All recommendations <Icon name="arrow" size={14} /></button>
          </header>
          <ul className="attention">
            {recs.slice(0, 5).map((r) => (
              <li key={r.id}>
                <Severity level={r.severity} />
                <span className="attention-title">{r.title}</span>
                <Evidence kind={r.evidence} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid-3">
        <section className="card">
          <header className="card-head">
            <div>
              <h2>Relationship provenance</h2>
              <p className="card-sub">How SQLsage knows each edge exists</p>
            </div>
          </header>
          <div className="card-body">
            <div className="split-bar" role="img" aria-label={`${verified} verified, ${inferred} inferred`}>
              <span className="split-a" style={{ flex: verified }} />
              <span className="split-b" style={{ flex: inferred || 0.0001 }} />
            </div>
            <ul className="legend-list">
              <li><i className="sw sw-a" /> Verified by foreign key <b>{verified}</b></li>
              <li><i className="sw sw-b" /> Inferred from naming <b>{inferred}</b></li>
            </ul>
            <p className="note">Inferred relationships are used for joins only when no verified path exists, and are always disclosed in answers.</p>
          </div>
        </section>

        <section className="card">
          <header className="card-head">
            <div>
              <h2>Guardrails</h2>
              <p className="card-sub">Applied to every query SQLsage runs</p>
            </div>
          </header>
          <dl className="kv">
            <div><dt>Database role</dt><dd>sqlsage_readonly</dd></div>
            <div><dt>Transaction</dt><dd>READ ONLY</dd></div>
            <div><dt>Statement timeout</dt><dd>5,000 ms</dd></div>
            <div><dt>Row limit</dt><dd>500</dd></div>
            <div><dt>Egress policy</dt><dd>schema</dd></div>
            <div><dt>Model</dt><dd>{ctx.live ? "Configured on server" : "None · demo"}</dd></div>
          </dl>
        </section>

        <section className="card">
          <header className="card-head">
            <div>
              <h2>Start with a question</h2>
              <p className="card-sub">Answered with validated, read-only SQL</p>
            </div>
          </header>
          <ul className="quick">
            {ANSWERS.map((a) => (
              <li key={a.question}>
                <button type="button" onClick={() => go("ask", { question: a.question })}>
                  <span>{a.question}</span>
                  <Icon name="arrow" size={14} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
